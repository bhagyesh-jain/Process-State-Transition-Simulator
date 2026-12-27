import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  createGuidedDemo,
  createInitialSimulation,
  getProcessesByChamber,
  selectProcess,
  spawnProcess,
  triggerSimulationEvent,
} from '../src/engine/processSimulator.js';
import { ALL_STATES } from '../src/engine/processStateMachine.js';
import { PDF_CREATE_OPTIONS, getStateVisual } from '../src/pdf/pdfTheme.js';
import {
  applyPdfWordBreaks,
  formatTick,
  truncatePdfText,
} from '../src/pdf/pdfLayout.js';
import { buildLearnMapPdf } from '../src/pdf/buildLearnMapPdf.js';
import { buildStoryPdf } from '../src/pdf/buildStoryPdf.js';
import {
  buildSimulatePdf,
  formatProcessTransitions,
  formatReadyQueue,
  normalizeSimulateSnapshot,
} from '../src/pdf/buildSimulatePdf.js';

function collectText(node, out = []) {
  if (node === null || node === undefined) return out;
  if (typeof node === 'string' || typeof node === 'number') {
    out.push(String(node));
    return out;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectText(item, out);
    return out;
  }
  if (typeof node === 'object') {
    if (node.text !== undefined) collectText(node.text, out);
    if (Array.isArray(node.stack)) collectText(node.stack, out);
    if (Array.isArray(node.columns)) collectText(node.columns, out);
    if (node.table && Array.isArray(node.table.body)) collectText(node.table.body, out);
    if (node.content !== undefined) collectText(node.content, out);
  }
  return out;
}

function plainText(node) {
  return collectText(node).join(' ').replace(/\s+/g, ' ');
}

function collectObjects(node, predicate, out = []) {
  if (node === null || node === undefined) return out;
  if (Array.isArray(node)) {
    for (const item of node) collectObjects(item, predicate, out);
    return out;
  }
  if (typeof node === 'object') {
    if (predicate(node)) out.push(node);
    for (const value of Object.values(node)) {
      if (value && typeof value === 'object') collectObjects(value, predicate, out);
    }
  }
  return out;
}

function collectTables(doc, out = []) {
  collectObjects(doc, (node) => Boolean(node.table && Array.isArray(node.table.body)), out);
  return out;
}

function findProcessTable(doc) {
  return (
    collectTables(doc).find(
      (node) =>
        Array.isArray(node.table.widths) &&
        node.table.widths.length === 4 &&
        node.table.body[0]?.some((cell) => cell.text === 'Current state'),
    ) ?? null
  );
}

function findPanelByLabel(doc, label) {
  return (
    collectObjects(
      doc,
      (node) =>
        node.table?.body?.[0]?.[0]?.stack?.[0]?.text === label &&
        Array.isArray(node.table.body[0][0].stack),
    )[0] ?? null
  );
}

function snapshotOf(sim) {
  return {
    sim,
    chambers: getProcessesByChamber(sim),
    selectedProcess: sim.processes.find((proc) => proc.pid === sim.selectedPid) ?? null,
  };
}

function makeProcesses(count) {
  let sim = createInitialSimulation();
  for (let index = 0; index < count; index += 1) {
    sim = spawnProcess(sim, `proc-${index + 1}`);
  }
  return sim;
}

describe('pdfSimulate — pure helpers', () => {
  it('normalizes omitted chambers/selectedProcess without mutating sim', () => {
    const sim = createInitialSimulation();
    const normalized = normalizeSimulateSnapshot({ sim });
    expect(normalized.sim).toBe(sim);
    expect(normalized.chambers).toEqual(getProcessesByChamber(sim));
    expect(normalized.selectedProcess).toBeNull();
    expect(sim.processes).toEqual([]);
    const empty = normalizeSimulateSnapshot();
    expect(empty.sim.processes).toEqual([]);
    expect(empty.sim.logs).toEqual([]);
    expect(empty.sim.lastFeedback).toBeNull();
  });

  it('keeps every process in creation order without an omission cap', () => {
    const sim = makeProcesses(9);
    const doc = buildSimulatePdf(snapshotOf(sim));
    const table = findProcessTable(doc);
    expect(table.table.body).toHaveLength(10);
    expect(table.table.body.slice(1).map((row) => row[0].text)).toEqual([
      'P1',
      'P2',
      'P3',
      'P4',
      'P5',
      'P6',
      'P7',
      'P8',
      'P9',
    ]);
    expect(table.table.headerRows).toBe(1);
    expect(table.table.keepWithHeaderRows).toBe(1);
    expect(table.table.dontBreakRows).toBe(true);
  });

  it('formats ready queue FIFO order and caps very long queues', () => {
    expect(formatReadyQueue(createInitialSimulation())).toEqual({
      primary: 'Empty',
      detail: '0 ready · FIFO order',
    });
    expect(formatReadyQueue({ readyOrder: ['P4', 'P5'] })).toEqual({
      primary: 'P4 (HEAD) → P5',
      detail: '2 ready · FIFO order',
    });
    const longQueue = formatReadyQueue(
      { readyOrder: ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'] },
      4,
    );
    expect(longQueue.primary).toBe('P1 (HEAD) → P2 → P3 → P4 → … +3 more');
    expect(longQueue.detail).toBe('7 ready · FIFO order');
  });

  it('formats short transition chains and compresses long or wide ones', () => {
    expect(formatProcessTransitions({ history: [] })).toBe('No transitions recorded');
    expect(
      formatProcessTransitions({
        history: [{ from: null, event: 'create', to: 'New' }],
      }),
    ).toBe('None → create → New');
    const longHistory = Array.from({ length: 9 }, (_, index) => ({
      from: index === 0 ? null : 'Ready',
      event: index === 0 ? 'create' : 'dispatch',
      to: index === 0 ? 'New' : 'Running',
    }));
    const compressed = formatProcessTransitions({ history: longHistory });
    expect(compressed).toContain('… (7 more)');
    expect(compressed.startsWith('None → create → New → …')).toBe(true);
    expect(compressed.endsWith('Ready → dispatch → Running')).toBe(true);
    const wide = formatProcessTransitions({
      history: [
        { from: null, event: 'create', to: 'New' },
        {
          from: 'Running',
          event: 'I/O request with a deliberately verbose kernel event label',
          to: 'Waiting/Blocked',
        },
      ],
    });
    expect(wide.length).toBeLessThanOrEqual(120);
  });
});

describe('pdfSimulate — empty initial simulation', () => {
  const sim = createInitialSimulation();
  const doc = buildSimulatePdf({ sim });
  const text = collectText(doc).join('\n');

  it('creates a single-page A4 snapshot with metrics and empty state', () => {
    expect(doc.pageSize).toBe('A4');
    expect(doc.pageOrientation).toBe('portrait');
    expect(doc.pageMargins).toEqual([36, 52, 36, 46]);
    expect(doc.content).toHaveLength(7);
    expect(collectObjects(doc.content, (node) => node.pageBreak !== undefined)).toHaveLength(0);
    expect(text).toContain('M1 · SIMULATE');
    expect(text).toContain('Simulate Mode — Simulation Snapshot');
    expect(text).toContain('t=00 · 0 processes · CPU: IDLE · Selected: None');
    expect(text).toContain('CPU ALLOCATION');
    expect(text).toContain('CPU IDLE');
    expect(text).toContain('READY QUEUE');
    expect(text).toContain('Empty');
    expect(text).toContain('0 ready · FIFO order');
    expect(text).toContain('SNAPSHOT');
    expect(text).toContain('Selected: None');
  });

  it('renders the lifecycle diagram with zero counts and empty notices', () => {
    expect(text).toContain('Lifecycle Diagram');
    for (const state of ALL_STATES) {
      const visual = getStateVisual(state);
      expect(text).toContain(`${visual.code} · ${visual.shortTag} (0)`);
      expect(text).toContain(visual.subtitle);
    }
    expect(text).toContain('Processes in Snapshot');
    expect(text).toContain('0 processes in creation order · all processes included.');
    expect(text).toContain(
      'No processes in this simulation yet. Create a process or load the Guided Demo in Simulate mode.',
    );
    expect(text).toContain('EVENT & HISTORY SUMMARY');
    expect(text).toContain('0 events · 0 accepted · 0 blocked');
    expect(text).toContain('0 processes · 0 recorded history steps');
    expect(text).toContain('No kernel events have been recorded yet.');
    expect(text).toContain('LATEST KERNEL FEEDBACK');
    expect(text).toContain('No kernel feedback yet for this snapshot.');
    expect(text).not.toMatch(/\bnull\b/);
    expect(text).not.toMatch(/\bundefined\b/);
    expect(findProcessTable(doc)).toBeNull();
  });
});

describe('pdfSimulate — single created process', () => {
  const sim = spawnProcess(createInitialSimulation(), 'alpha');
  const doc = buildSimulatePdf(snapshotOf(sim));
  const text = collectText(doc).join('\n');

  it('lists the process once with selection flag, state chip, and creation transition', () => {
    expect(text).toContain('P1');
    expect(text).toContain('alpha');
    expect(text).toContain('t=01 · 1 process · CPU: IDLE · Selected: P1 alpha');
    expect(text).toContain('CPU IDLE');
    expect(text).toContain('Empty');
    expect(text).toContain('1 process in creation order · all processes included.');
    const table = findProcessTable(doc);
    expect(table).not.toBeNull();
    expect(table.table.widths).toEqual([36, 148, 104, '*']);
    expect(table.table.headerRows).toBe(1);
    expect(table.table.keepWithHeaderRows).toBe(1);
    expect(table.table.dontBreakRows).toBe(true);
    expect(table.table.body[0].map((cell) => cell.text)).toEqual([
      'PID',
      'Process',
      'Current state',
      'Important transitions',
    ]);
    expect(table.table.body).toHaveLength(2);
    const row = table.table.body[1];
    expect(row[0].text).toBe('P1');
    expect(collectText(row[1])).toEqual(['alpha', 'Selected']);
    const visual = getStateVisual('New');
    expect(collectText(row[2])).toContain(`${visual.code} · New`);
    expect(row[3].text).toBe('None → create → New');
    expect(collectObjects(doc.content, (node) => node.pageBreak !== undefined)).toHaveLength(0);
  });

  it('summarizes the single creation event and the latest feedback', () => {
    const summary = findPanelByLabel(doc, 'EVENT & HISTORY SUMMARY');
    const summaryText = plainText(summary);
    expect(summaryText).toContain('1 event · 1 accepted · 0 blocked');
    expect(summaryText).toContain('1 process · 1 recorded history step');
    expect(summaryText).toContain('RECENT EVENTS (LATEST FIRST)');
    expect(summaryText).toContain('t=01 · P1 · OK · None → create → New');

    const feedback = findPanelByLabel(doc, 'LATEST KERNEL FEEDBACK');
    const feedbackText = plainText(feedback);
    expect(feedbackText).toContain('ACCEPTED');
    expect(feedbackText).toContain('t=01');
    expect(feedbackText).toContain('Process: P1 · alpha');
    expect(feedbackText).toContain('Event: create');
    expect(feedbackText).toContain('State: New');
    expect(feedbackText).toContain('Reason: Created P1 (alpha) in the New state.');
    expect(feedbackText).toContain('Valid next: admit');
    expect(text).not.toMatch(/\bnull\b|\bundefined\b/);
  });
});

describe('pdfSimulate — four processes fit on one page', () => {
  const sim = makeProcesses(4);
  const doc = buildSimulatePdf(snapshotOf(sim));
  const text = collectText(doc).join('\n');

  it('shows all four rows without an omission notice and caps recent events at three', () => {
    const table = findProcessTable(doc);
    expect(table.table.body).toHaveLength(5);
    expect(table.table.body.slice(1).map((row) => row[0].text)).toEqual([
      'P1',
      'P2',
      'P3',
      'P4',
    ]);
    expect(text).toContain('t=04 · 4 processes · CPU: IDLE · Selected: P4 proc-4');
    expect(text).toContain('4 processes in creation order · all processes included.');
    expect(text).not.toContain('Showing only');
    expect(text).not.toContain('omitted');
    expect(text).toContain('RECENT EVENTS (LATEST 3 OF 4)');
    expect(text).toContain('t=04 · P4 · OK · None → create → New');
    expect(text).toContain('t=03 · P3 · OK · None → create → New');
    expect(text).toContain('t=02 · P2 · OK · None → create → New');
    expect(text).not.toContain('t=01 · P1 · OK');
    expect(text).toContain('4 events · 4 accepted · 0 blocked');
    expect(doc.content).toHaveLength(7);
    expect(collectObjects(doc.content, (node) => node.pageBreak !== undefined)).toHaveLength(0);
  });
});

describe('pdfSimulate — Guided Demo fixture (>4 processes)', () => {
  const sim = createGuidedDemo();
  const doc = buildSimulatePdf(snapshotOf(sim));
  const text = collectText(doc).join('\n');
  const table = findProcessTable(doc);

  it('includes all six processes in creation order with no omission notice', () => {
    expect(table).not.toBeNull();
    expect(table.table.body).toHaveLength(7);
    expect(table.table.body.slice(1).map((row) => row[0].text)).toEqual([
      'P1',
      'P2',
      'P3',
      'P4',
      'P5',
      'P6',
    ]);
    expect(table.table.body.slice(1).map((row) => collectText(row[1])[0])).toEqual([
      'boot-check',
      'disk-io',
      'cpu-worker',
      'cache-sync',
      'log-flush',
      'net-probe',
    ]);
    expect(text).toContain('6 processes in creation order · all processes included.');
    expect(text).not.toContain('Showing only');
    expect(text).not.toContain('omitted');
    expect(text).not.toContain('up to 4');
    expect(text).toContain('log-flush');
    expect(text).toContain('net-probe');
    expect(table.table.headerRows).toBe(1);
    expect(table.table.keepWithHeaderRows).toBe(1);
    expect(table.table.dontBreakRows).toBe(true);
    expect(doc.content.at(-1).unbreakable).toBe(true);
  });

  it('matches the guided demo snapshot values, CPU allocation, and Ready queue', () => {
    expect(sim.tick).toBe(16);
    expect(sim.selectedPid).toBe('P4');
    expect(text).toContain('t=16 · 6 processes · CPU: P3 cpu-worker · Selected: P4 cache-sync');
    expect(text).toContain('P3 · cpu-worker');
    expect(text).toContain('Single core · executing');
    expect(text).toContain('P4 (HEAD) → P5');
    expect(text).toContain('2 ready · FIFO order');
    expect(text).toContain('t=16 · 6 processes');
    expect(text).toContain('Selected: P4 · cache-sync');
  });

  it('renders every process with its state chip, flags, and important transitions', () => {
    const visual = (state) => getStateVisual(state);
    const rows = table.table.body.slice(1);
    expect(collectText(rows[0][2])).toContain(`${visual('Terminated').code} · Terminated`);
    expect(rows[0][3].text).toBe(
      'None → create → New → admit → Ready → dispatch → Running → exit → Terminated',
    );
    expect(collectText(rows[1][2])).toContain(
      `${visual('Waiting/Blocked').code} · Waiting/Blocked`,
    );
    expect(rows[1][3].text).toBe(
      'None → create → New → admit → Ready → dispatch → Running → I/O request → Waiting/Blocked',
    );
    expect(collectText(rows[2][2])).toContain(`${visual('Running').code} · Running`);
    expect(rows[2][3].text).toBe(
      'None → create → New → admit → Ready → dispatch → Running',
    );
    expect(collectText(rows[2][1])).toEqual(['cpu-worker']);

    expect(collectText(rows[3][2])).toContain(`${visual('Ready').code} · Ready`);
    expect(rows[3][3].text).toBe('None → create → New → admit → Ready');
    expect(collectText(rows[3][1])).toEqual([
      'cache-sync',
      'Selected · QUEUE #1 · HEAD',
    ]);

    expect(collectText(rows[4][2])).toContain(`${visual('Ready').code} · Ready`);
    expect(rows[4][3].text).toBe('None → create → New → admit → Ready');
    expect(collectText(rows[4][1])).toEqual(['log-flush', 'QUEUE #2']);

    expect(collectText(rows[5][2])).toContain(`${visual('New').code} · New`);
    expect(rows[5][3].text).toBe('None → create → New');
    expect(collectText(rows[5][1])).toEqual(['net-probe']);
  });

  it('summarizes all 16 events with only the latest three rows shown', () => {
    const summary = findPanelByLabel(doc, 'EVENT & HISTORY SUMMARY');
    const summaryText = plainText(summary);
    expect(summaryText).toContain('16 events · 16 accepted · 0 blocked');
    expect(summaryText).toContain('6 processes · 16 recorded history steps');
    expect(summaryText).toContain('RECENT EVENTS (LATEST 3 OF 16)');
    expect(summaryText).toContain('t=16 · P6 · OK · None → create → New');
    expect(summaryText).toContain('t=15 · P5 · OK · New → admit → Ready');
    expect(summaryText).toContain('t=14 · P5 · OK · None → create → New');
    expect(summaryText).not.toContain('t=13 · P4');
    expect(summaryText).not.toContain('demo');
  });

  it('shows guided-demo feedback (event demo) only in the feedback block', () => {
    const feedback = findPanelByLabel(doc, 'LATEST KERNEL FEEDBACK');
    const feedbackText = plainText(feedback);
    expect(feedbackText).toContain('ACCEPTED');
    expect(feedbackText).toContain('t=16');
    expect(feedbackText).toContain('Process: P4 · cache-sync');
    expect(feedbackText).toContain('Event: demo');
    expect(feedbackText).toContain('State: Ready');
    expect(feedbackText).toContain('Guided demo loaded with 6 processes');
    expect(feedbackText).toContain('Valid next: dispatch');
    expect(sim.lastFeedback.event).toBe('demo');
    expect(text).toContain('Guided demo loaded with 6 processes');
    expect(doc.content).toHaveLength(7);
    expect(collectObjects(doc.content, (node) => node.pageBreak !== undefined)).toHaveLength(0);
  });
});

describe('pdfSimulate — large process counts', () => {
  const COUNT = 60;
  const sim = makeProcesses(COUNT);
  const doc = buildSimulatePdf(snapshotOf(sim));
  const table = findProcessTable(doc);
  const text = collectText(doc).join('\n');

  it('includes every process without truncating, omitting, or capping the table', () => {
    expect(table).not.toBeNull();
    expect(table.table.body).toHaveLength(COUNT + 1);
    const rows = table.table.body.slice(1);
    expect(rows.map((row) => row[0].text)).toEqual(
      Array.from({ length: COUNT }, (_, index) => `P${index + 1}`),
    );
    expect(rows.map((row) => collectText(row[1])[0])).toEqual(
      Array.from({ length: COUNT }, (_, index) => `proc-${index + 1}`),
    );
    expect(rows.every((row) => row[3].text === 'None → create → New')).toBe(true);
    expect(text).toContain(`${COUNT} processes in creation order · all processes included.`);
    expect(text).not.toMatch(/Showing only|\bomitted\b|up to 4/);
    expect(table.table.headerRows).toBe(1);
    expect(table.table.keepWithHeaderRows).toBe(1);
    expect(table.table.dontBreakRows).toBe(true);
    expect(doc.content).toHaveLength(7);
    expect(collectObjects(doc.content, (node) => node.pageBreak !== undefined)).toHaveLength(0);
  });

  it('keeps the metrics, lifecycle diagram, Ready queue, summary, and feedback alongside all processes', () => {
    expect(text).toContain('CPU ALLOCATION');
    expect(text).toContain('READY QUEUE');
    expect(text).toContain('SNAPSHOT');
    expect(text).toContain(`${formatTick(sim.tick)} · ${COUNT} processes`);
    expect(text).toContain('Lifecycle Diagram');
    for (const state of ALL_STATES) {
      expect(text).toContain(getStateVisual(state).subtitle);
    }
    const summaryText = plainText(findPanelByLabel(doc, 'EVENT & HISTORY SUMMARY'));
    expect(summaryText).toContain(`${COUNT} events · ${COUNT} accepted · 0 blocked`);
    expect(summaryText).toContain(
      `${COUNT} processes · ${COUNT} recorded history steps`,
    );
    expect(summaryText).toContain(`RECENT EVENTS (LATEST 3 OF ${COUNT})`);
    expect(summaryText).toContain(`t=${String(COUNT).padStart(2, '0')} · P${COUNT} · OK · None → create → New`);
    const feedbackText = plainText(findPanelByLabel(doc, 'LATEST KERNEL FEEDBACK'));
    expect(feedbackText).toContain(`Process: P${COUNT} · proc-${COUNT}`);
    expect(feedbackText).toContain('Event: create');
    expect(feedbackText).toContain('State: New');
  });
});

describe('pdfSimulate — no-selection blocked attempt after reset', () => {
  const sim = triggerSimulationEvent(createInitialSimulation(), 'admit');
  const doc = buildSimulatePdf(snapshotOf(sim));
  const text = collectText(doc).join('\n');
  const summaryText = plainText(findPanelByLabel(doc, 'EVENT & HISTORY SUMMARY'));
  const feedbackText = plainText(findPanelByLabel(doc, 'LATEST KERNEL FEEDBACK'));

  it('preserves sentinels and never prints literal null/undefined', () => {
    expect(sim.tick).toBe(1);
    expect(sim.logs).toHaveLength(1);
    expect(sim.logs[0].pid).toBe('—');
    expect(sim.lastFeedback.pid).toBeNull();
    expect(summaryText).toContain('1 event · 0 accepted · 1 blocked');
    expect(summaryText).toContain('t=01 · — · BLOCKED · None ✕ admit');
    expect(feedbackText).toContain('BLOCKED');
    expect(feedbackText).toContain('Process: No process selected');
    expect(feedbackText).toContain('Event: admit');
    expect(feedbackText).toContain('State: None');
    expect(feedbackText).not.toContain('null');
    expect(text).not.toMatch(/\bnull\b/);
    expect(text).not.toMatch(/\bundefined\b/);
  });
});

describe('pdfSimulate — blocked CPU and FIFO attempts', () => {
  it('renders blocked CPU-busy Dispatch with concise reason and valid-next', () => {
    const sim = triggerSimulationEvent(createGuidedDemo(), 'dispatch');
    const doc = buildSimulatePdf(snapshotOf(sim));
    const summaryText = plainText(findPanelByLabel(doc, 'EVENT & HISTORY SUMMARY'));
    const feedbackText = plainText(findPanelByLabel(doc, 'LATEST KERNEL FEEDBACK'));
    const latest = sim.logs.at(-1);
    expect(latest.ok).toBe(false);
    expect(latest.tick).toBe(17);
    expect(summaryText).toContain('RECENT EVENTS (LATEST 3 OF 17)');
    expect(summaryText).toContain('t=17 · P4 · BLOCKED · Ready ✕ dispatch');
    expect(feedbackText).toContain('BLOCKED');
    expect(feedbackText).toContain('t=17');
    expect(feedbackText).toContain('Process: P4 · cache-sync');
    expect(feedbackText).toContain('State: Ready');
    expect(feedbackText).toContain('Valid next: timeout, I/O request, exit');
    expect(feedbackText).toContain('CPU is busy running P3 (cpu-worker)');
    expect(feedbackText).toContain('…');
    expect(feedbackText).not.toContain(latest.reason);
    expect(collectText(feedbackText).join(' ')).not.toMatch(/\bnull\b|\bundefined\b/);
  });

  it('renders blocked FIFO Dispatch on non-head Ready process', () => {
    let sim = createGuidedDemo();
    sim = selectProcess(sim, 'P3');
    sim = triggerSimulationEvent(sim, 'timeout');
    sim = selectProcess(sim, 'P5');
    sim = triggerSimulationEvent(sim, 'dispatch');
    const doc = buildSimulatePdf(snapshotOf(sim));
    const summaryText = plainText(findPanelByLabel(doc, 'EVENT & HISTORY SUMMARY'));
    const feedbackText = plainText(findPanelByLabel(doc, 'LATEST KERNEL FEEDBACK'));
    const latest = sim.logs.at(-1);
    expect(latest.ok).toBe(false);
    expect(latest.pid).toBe('P5');
    expect(latest.reason).toContain('Ready queue enforces FIFO order: P4 is first');
    expect(summaryText).toContain(`t=${latest.tick} · P5 · BLOCKED · Ready ✕ dispatch`);
    expect(feedbackText).toContain('BLOCKED');
    expect(feedbackText).toContain('Process: P5 · log-flush');
    expect(feedbackText).toContain('State: Ready');
    expect(feedbackText).toContain('Ready queue enforces FIFO order: P4 is first');
    expect(feedbackText).toContain('Valid next: dispatch');
  });
});

describe('pdfSimulate — duplicates, long names, many logs, long reasons', () => {
  it('distinguishes duplicate names by PID', () => {
    let sim = createInitialSimulation();
    sim = spawnProcess(sim, 'duplicate');
    sim = spawnProcess(sim, 'duplicate');
    const doc = buildSimulatePdf(snapshotOf(sim));
    const text = collectText(doc).join('\n');
    expect(text).toContain('P1');
    expect(text).toContain('P2');
    const table = findProcessTable(doc);
    expect(table.table.body.slice(1).map((row) => row[0].text)).toEqual(['P1', 'P2']);
    expect(text.match(/duplicate/g).length).toBeGreaterThanOrEqual(2);
  });

  it('keeps a 28-character process name fully in the process table and truncates only compact summaries', () => {
    const name = 'A'.repeat(28);
    const sim = spawnProcess(createInitialSimulation(), name);
    const doc = buildSimulatePdf(snapshotOf(sim));
    const table = findProcessTable(doc);
    const tableName = collectText(table.table.body[1][1])[0];
    expect(tableName).toBe(name);
    expect(tableName.endsWith('…')).toBe(false);
    expect(collectText(table.table.body[1][1])).toContain('Selected');
    const compactSections = [
      doc.content[0],
      doc.content[1],
      doc.content[2],
    ].map((node) => collectText(node).join('\n'));
    expect(compactSections.join('\n')).toContain(truncatePdfText(name, 24));
    for (const section of compactSections) {
      expect(section).not.toContain(name);
    }
  });

  it('summarizes 300+ logs as counts plus the latest three instead of a full log table', () => {
    let sim = spawnProcess(createInitialSimulation(), 'logger');
    for (let i = 0; i < 320; i += 1) {
      sim = triggerSimulationEvent(sim, 'dispatch');
    }
    expect(sim.logs.length).toBe(321);
    const doc = buildSimulatePdf(snapshotOf(sim));
    const summaryText = plainText(findPanelByLabel(doc, 'EVENT & HISTORY SUMMARY'));
    expect(summaryText).toContain('321 events · 1 accepted · 320 blocked');
    expect(summaryText).toContain('1 process · 1 recorded history step');
    expect(summaryText).toContain('RECENT EVENTS (LATEST 3 OF 321)');
    expect(summaryText).toContain('t=321 · P1 · BLOCKED · New ✕ dispatch');
    expect(summaryText).toContain('t=320 · P1 · BLOCKED · New ✕ dispatch');
    expect(summaryText).toContain('t=319 · P1 · BLOCKED · New ✕ dispatch');
    expect(summaryText).not.toContain('t=318 · P1');
    expect(
      collectObjects(
        doc,
        (node) => Array.isArray(node.table?.body) && node.table.body.length > 5,
      ),
    ).toHaveLength(0);
    expect(doc.content).toHaveLength(7);
    expect(collectObjects(doc.content, (node) => node.pageBreak !== undefined)).toHaveLength(0);
  });

  it('truncates a 6,000-character reason and does not mutate the snapshot', () => {
    const base = snapshotOf(spawnProcess(createInitialSimulation(), 'long-reason'));
    const longReason = `${'R'.repeat(6000)} end-marker`;
    const sim = {
      ...base.sim,
      logs: base.sim.logs.map((entry, index) =>
        index === 0 ? { ...entry, reason: longReason } : entry,
      ),
      lastFeedback: { ...base.sim.lastFeedback, reason: longReason },
    };
    const before = JSON.stringify(sim);
    const snapshot = { sim, chambers: base.chambers, selectedProcess: base.selectedProcess };
    const doc = buildSimulatePdf(snapshot);
    expect(JSON.stringify(sim)).toBe(before);
    const texts = collectText(doc);
    expect(texts.some((entry) => entry.length >= 6000)).toBe(false);
    expect(texts.some((entry) => entry.includes('end-marker'))).toBe(false);
    const feedback = findPanelByLabel(doc, 'LATEST KERNEL FEEDBACK');
    const reasonNode = collectObjects(
      feedback,
      (node) =>
        Array.isArray(node.text) &&
        node.text.some((span) => span.text === 'Reason: ') &&
        node.text.some((span) => typeof span.text === 'string' && span.text.startsWith('RRR')),
    )[0];
    expect(reasonNode).toBeDefined();
    const renderedReason = reasonNode.text
      .filter((span) => typeof span.text === 'string' && span.text.startsWith('RRR'))
      .map((span) => span.text)
      .join('');
    expect(renderedReason).toBe(truncatePdfText(longReason, 120));
    expect(renderedReason.endsWith('…')).toBe(true);
  });

  it('includes every final feedback field and uses the compact section structure', () => {
    const snapshot = snapshotOf(createGuidedDemo());
    const doc = buildSimulatePdf(snapshot);
    const feedbackText = collectText(
      findPanelByLabel(doc, 'LATEST KERNEL FEEDBACK'),
    ).join('\n');
    const fb = snapshot.sim.lastFeedback;
    expect(feedbackText).toContain('ACCEPTED');
    expect(feedbackText).toContain('t=16');
    expect(feedbackText).toContain('Process: ');
    expect(feedbackText).toContain(`${fb.pid} · ${fb.processName}`);
    expect(feedbackText).toContain('Event: ');
    expect(feedbackText).toContain(fb.event);
    expect(feedbackText).toContain('State: ');
    expect(feedbackText).toContain(fb.currentState);
    expect(feedbackText).toContain('Reason: ');
    expect(feedbackText).toContain('Valid next: ');
    expect(feedbackText).toContain(fb.validNextEvents.join(', '));

    const text = collectText(doc).join('\n');
    expect(text).toContain('Lifecycle Diagram');
    expect(text).toContain('Processes in Snapshot');
    expect(text).toContain('EVENT & HISTORY SUMMARY');
    expect(text).toContain('LATEST KERNEL FEEDBACK');
    expect(text).not.toMatch(/\bnull\b|\bundefined\b/);
  });
});

const require = createRequire(import.meta.url);
const pdfMake = require('pdfmake');
const fontFile = (name) =>
  fileURLToPath(new URL(`../src/assets/fonts/${name}`, import.meta.url));

pdfMake.setFonts({
  IBMPlexSans: {
    normal: fontFile('IBMPlexSans-Regular.ttf'),
    bold: fontFile('IBMPlexSans-Bold.ttf'),
    italics: fontFile('IBMPlexSans-Regular.ttf'),
    bolditalics: fontFile('IBMPlexSans-Bold.ttf'),
  },
  JetBrainsMono: {
    normal: fontFile('JetBrainsMono-Regular.ttf'),
    bold: fontFile('JetBrainsMono-Bold.ttf'),
    italics: fontFile('JetBrainsMono-Regular.ttf'),
    bolditalics: fontFile('JetBrainsMono-Bold.ttf'),
  },
});
pdfMake.setLocalAccessPolicy(() => true);
pdfMake.setUrlAccessPolicy(() => false);

async function renderPdf(docDefinition) {
  const prepared = applyPdfWordBreaks(docDefinition);
  const buffer = await pdfMake
    .createPdf(prepared, { ...PDF_CREATE_OPTIONS })
    .getBuffer();
  const raw = buffer.toString('latin1');
  const pages = (raw.match(/\/Type\s*\/Page\b/g) ?? []).length;
  const mediaBoxes = [...raw.matchAll(/\/MediaBox\s*\[([^\]]+)\]/g)].map((match) =>
    match[1].trim(),
  );
  return { pages, mediaBoxes: [...new Set(mediaBoxes)] };
}

describe('pdfSimulate — rendered page counts and orientations', () => {
  it('renders 0, 1, and 4 processes on one portrait A4 page', async () => {
    for (const count of [0, 1, 4]) {
      const sim = count === 0 ? createInitialSimulation() : makeProcesses(count);
      const rendered = await renderPdf(buildSimulatePdf(snapshotOf(sim)));
      expect(rendered.pages, `${count} processes`).toBe(1);
      expect(rendered.mediaBoxes).toEqual(['0 0 595.28 841.89']);
    }
  });

  it('uses additional pages for the 6-process Guided Demo and large process counts', async () => {
    const demo = await renderPdf(buildSimulatePdf(snapshotOf(createGuidedDemo())));
    expect(demo.pages).toBeGreaterThan(1);
    expect(demo.mediaBoxes).toEqual(['0 0 595.28 841.89']);

    const large = await renderPdf(buildSimulatePdf(snapshotOf(makeProcesses(100))));
    expect(large.pages).toBeGreaterThan(demo.pages);
    expect(large.mediaBoxes).toEqual(['0 0 595.28 841.89']);
  });

  it('keeps Learn Map on exactly one landscape A4 page and Story Mode on one portrait A4 page', async () => {
    const learn = await renderPdf(buildLearnMapPdf());
    expect(learn.pages).toBe(1);
    expect(learn.mediaBoxes).toEqual(['0 0 841.89 595.28']);

    const story = await renderPdf(buildStoryPdf());
    expect(story.pages).toBe(1);
    expect(story.mediaBoxes).toEqual(['0 0 595.28 841.89']);
  });
});
