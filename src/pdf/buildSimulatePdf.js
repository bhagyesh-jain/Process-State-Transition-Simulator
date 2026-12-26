/**
 * Mode 1 — Simulate PDF content builder.
 * Pure JS: consumes a point-in-time snapshot, never reads React/DOM and never
 * re-runs or mutates the simulator. Designed as a single-page A4 revision sheet:
 * up to four processes, compact lifecycle diagram, CPU/Ready snapshot, and a
 * short event/history summary (never the full log).
 */
import {
  ALL_STATES,
  PROCESS_STATES,
} from '../engine/processStateMachine.js';
import { getProcessesByChamber } from '../engine/processSimulator.js';
import {
  PDF_COLORS,
  PDF_FONTS,
} from './pdfTheme.js';
import {
  chip,
  compactModeHeader,
  compactSectionHeading,
  createDocDefinition,
  formatEventList,
  formatTick,
  lifecycleLegend,
  makeTable,
  normalizePdfText,
  panel,
  stateChip,
  truncatePdfText,
} from './pdfLayout.js';

export const SIMULATE_PROCESS_LIMIT = 4;
const TRANSITION_CHAIN_LIMIT = 4;
const RECENT_EVENT_LIMIT = 3;
const FEEDBACK_REASON_LIMIT = 120;

function emptySimulation() {
  return {
    processes: [],
    readyOrder: [],
    selectedPid: null,
    nextPidNumber: 1,
    tick: 0,
    logs: [],
    lastFeedback: null,
  };
}

export function normalizeSimulateSnapshot(snapshot) {
  const sim = snapshot?.sim ?? emptySimulation();
  const hasChambers = snapshot && snapshot.chambers !== undefined && snapshot.chambers !== null;
  const chambers = hasChambers ? snapshot.chambers : getProcessesByChamber(sim);
  const hasSelected =
    snapshot &&
    Object.prototype.hasOwnProperty.call(snapshot, 'selectedProcess');
  const selectedProcess = hasSelected
    ? snapshot.selectedProcess
    : sim.processes.find((proc) => proc.pid === sim.selectedPid) ?? null;
  return { sim, chambers, selectedProcess };
}

export function selectVisibleProcesses(sim, limit = SIMULATE_PROCESS_LIMIT) {
  const processes = Array.isArray(sim?.processes) ? sim.processes : [];
  return {
    visible: processes.slice(0, limit),
    total: processes.length,
    omitted: processes.slice(limit),
  };
}

function richSpans(value, style = {}) {
  const normalized = normalizePdfText(value);
  if (!normalized.includes('✕')) return [{ text: normalized, ...style }];
  const parts = normalized.split('✕');
  const spans = [];
  parts.forEach((part, index) => {
    if (part) spans.push({ text: part, ...style });
    if (index < parts.length - 1) {
      spans.push({ text: '✕', ...style, font: PDF_FONTS.mono });
    }
  });
  return spans;
}

function richNode(value, style = {}) {
  const spans = richSpans(value, style);
  if (spans.length === 1 && !normalizePdfText(value).includes('✕')) {
    return spans[0];
  }
  return { text: spans };
}

const TRANSITION_CHAIN_MAX_CHARS = 88;

export function formatProcessTransitions(process, limit = TRANSITION_CHAIN_LIMIT) {
  const history = Array.isArray(process?.history)
    ? process.history.filter(Boolean)
    : [];
  if (history.length === 0) return 'No transitions recorded';

  const segment = (entry, index) => {
    const from = entry.from ?? 'None';
    const event = entry.event ?? 'unknown';
    const to = entry.to ?? 'None';
    return index === 0 ? `${from} → ${event} → ${to}` : `${event} → ${to}`;
  };
  const fullChain = (entries) =>
    entries.map((entry, index) => segment(entry, index)).join(' → ');
  const full = fullChain(history);

  if (
    history.length <= limit &&
    full.length <= TRANSITION_CHAIN_MAX_CHARS
  ) {
    return full;
  }

  const first = history[0];
  const last = history[history.length - 1];
  const hidden = history.length - 2;
  if (hidden <= 0) return full;
  const firstText = `${first.from ?? 'None'} → ${first.event ?? 'unknown'} → ${first.to ?? 'None'}`;
  const lastText = `${last.from ?? 'None'} → ${last.event ?? 'unknown'} → ${last.to ?? 'None'}`;
  return `${firstText} → … (${hidden} more) → ${lastText}`;
}

export function formatReadyQueue(sim, maxEntries = 6) {
  const order = Array.isArray(sim?.readyOrder) ? sim.readyOrder : [];
  if (order.length === 0) {
    return { primary: 'Empty', detail: '0 ready · FIFO order' };
  }
  const shown = order.slice(0, maxEntries);
  const labels = shown.map((pid, index) =>
    index === 0 ? `${pid} (HEAD)` : pid,
  );
  const remaining = order.length - shown.length;
  const suffix = remaining > 0 ? ` → … +${remaining} more` : '';
  return {
    primary: `${labels.join(' → ')}${suffix}`,
    detail: `${order.length} ready · FIFO order`,
  };
}

function getQueueFlag(pid, sim) {
  const readyOrder = Array.isArray(sim.readyOrder) ? sim.readyOrder : [];
  const index = readyOrder.indexOf(pid);
  if (index === -1) return null;
  return index === 0 ? 'QUEUE #1 · HEAD' : `QUEUE #${index + 1}`;
}

function metricCard(label, valueNode, detail) {
  return {
    stack: [
      {
        text: label,
        font: PDF_FONTS.mono,
        fontSize: 7.8,
        bold: true,
        color: PDF_COLORS.inkSecondary,
        characterSpacing: 0.3,
      },
      { ...valueNode, margin: [0, 3, 0, 2] },
      {
        text: normalizePdfText(detail),
        fontSize: 8.4,
        color: PDF_COLORS.inkSecondary,
        lineHeight: 1.2,
      },
    ],
  };
}

function buildSnapshotPanel(sim, selectedProcess, ready) {
  const processes = Array.isArray(sim.processes) ? sim.processes : [];
  const running =
    processes.find((proc) => proc.state === PROCESS_STATES.RUNNING) ?? null;
  const selectedText = selectedProcess
    ? `Selected: ${selectedProcess.pid} · ${truncatePdfText(selectedProcess.name, 24)}`
    : 'Selected: None';
  const cpuValue = running
    ? richNode(`${running.pid} · ${truncatePdfText(running.name, 24)}`, {
        font: PDF_FONTS.mono,
        fontSize: 10,
        bold: true,
        color: PDF_COLORS.inkPrimary,
        lineHeight: 1.15,
      })
    : richNode('CPU IDLE', {
        font: PDF_FONTS.mono,
        fontSize: 10,
        bold: true,
        color: PDF_COLORS.inkSecondary,
      });

  return panel(
    {
      columns: [
        {
          width: '*',
          ...metricCard(
            'CPU ALLOCATION',
            cpuValue,
            running ? 'Single core · executing' : 'No running process',
          ),
        },
        {
          width: '*',
          ...metricCard(
            'READY QUEUE',
            richNode(ready.primary, {
              font: PDF_FONTS.mono,
              fontSize: 9,
              bold: true,
              color: PDF_COLORS.inkPrimary,
              lineHeight: 1.15,
            }),
            ready.detail,
          ),
        },
        {
          width: '*',
          ...metricCard(
            'SNAPSHOT',
            richNode(`${formatTick(sim.tick)} · ${processes.length} ${processes.length === 1 ? 'process' : 'processes'}`, {
              font: PDF_FONTS.mono,
              fontSize: 10,
              bold: true,
              color: PDF_COLORS.inkPrimary,
            }),
            selectedText,
          ),
        },
      ],
      columnGap: 12,
    },
    { fill: PDF_COLORS.surfacePanelAlt, padding: 9 },
  );
}

function buildOmittedNotice(total, omitted) {
  const text =
    `Showing only ${SIMULATE_PROCESS_LIMIT} of ${total} processes ` +
    `(${omitted.length} omitted) — first ${SIMULATE_PROCESS_LIMIT} in creation order are shown.`;
  return {
    ...panel(
      richNode(text, {
        fontSize: 9.2,
        bold: true,
        color: PDF_COLORS.inkPrimary,
        lineHeight: 1.25,
      }),
      {
        fill: PDF_COLORS.surfaceStep,
        border: PDF_COLORS.borderInk,
        accent: PDF_COLORS.borderInk,
        padding: 8,
      },
    ),
    margin: [0, 0, 0, 8],
  };
}

function buildProcessesTable(visible, sim) {
  const rows = visible.map((proc) => {
    const flags = [];
    if (proc.pid === sim.selectedPid) flags.push('Selected');
    const queueFlag = getQueueFlag(proc.pid, sim);
    if (queueFlag) flags.push(queueFlag);

    const nameNode = richNode(truncatePdfText(proc.name, 26), {
      fontSize: 9.4,
      bold: true,
      color: PDF_COLORS.inkPrimary,
    });
    const processCell = flags.length
      ? {
          stack: [
            nameNode,
            {
              text: normalizePdfText(flags.join(' · ')),
              font: PDF_FONTS.mono,
              fontSize: 7.8,
              bold: true,
              color: PDF_COLORS.inkSecondary,
              margin: [0, 1.5, 0, 0],
            },
          ],
        }
      : nameNode;

    return [
      {
        text: normalizePdfText(proc.pid),
        font: PDF_FONTS.mono,
        fontSize: 9.4,
        bold: true,
        color: PDF_COLORS.inkPrimary,
      },
      processCell,
      { stack: [stateChip(proc.state)] },
      {
        text: normalizePdfText(formatProcessTransitions(proc)),
        font: PDF_FONTS.mono,
        fontSize: 8.1,
        color: PDF_COLORS.inkPrimary,
        lineHeight: 1.3,
      },
    ];
  });

  return makeTable({
    widths: [36, 148, 104, '*'],
    header: ['PID', 'Process', 'Current state', 'Important transitions'],
    rows,
  });
}

function paletteFor(ok) {
  return ok
    ? {
        bg: PDF_COLORS.feedbackValidBg,
        border: PDF_COLORS.feedbackValidBorder,
        color: PDF_COLORS.feedbackValidInk,
      }
    : {
        bg: PDF_COLORS.feedbackErrorBg,
        border: PDF_COLORS.feedbackErrorBorder,
        color: PDF_COLORS.feedbackErrorInk,
      };
}

function buildEventSummaryPanel(sim, processes) {
  const logs = Array.isArray(sim.logs) ? sim.logs : [];
  const accepted = logs.filter((entry) => Boolean(entry.ok)).length;
  const blocked = logs.length - accepted;
  const historySteps = processes.reduce(
    (sum, proc) =>
      sum + (Array.isArray(proc.history) ? proc.history.length : 0),
    0,
  );
  const recent = logs.slice(-RECENT_EVENT_LIMIT).reverse();
  const recentLabel =
    logs.length > RECENT_EVENT_LIMIT
      ? `RECENT EVENTS (LATEST ${RECENT_EVENT_LIMIT} OF ${logs.length})`
      : 'RECENT EVENTS (LATEST FIRST)';

  const content = [
    {
      text: 'EVENT & HISTORY SUMMARY',
      font: PDF_FONTS.mono,
      fontSize: 7.8,
      bold: true,
      color: PDF_COLORS.inkSecondary,
      characterSpacing: 0.3,
    },
    {
      text: `${logs.length} ${logs.length === 1 ? 'event' : 'events'} · ${accepted} accepted · ${blocked} blocked`,
      fontSize: 9.5,
      bold: true,
      color: PDF_COLORS.inkPrimary,
      margin: [0, 3, 0, 1],
    },
    {
      text: `${processes.length} ${processes.length === 1 ? 'process' : 'processes'} · ${historySteps} recorded history ${historySteps === 1 ? 'step' : 'steps'}`,
      fontSize: 8.4,
      color: PDF_COLORS.inkSecondary,
      margin: [0, 0, 0, 5],
    },
    {
      text: recentLabel,
      font: PDF_FONTS.mono,
      fontSize: 7.6,
      bold: true,
      color: PDF_COLORS.inkSecondary,
      margin: [0, 0, 0, 3],
    },
  ];

  if (recent.length === 0) {
    content.push({
      text: 'No kernel events have been recorded yet.',
      fontSize: 8.8,
      color: PDF_COLORS.inkSecondary,
      lineHeight: 1.25,
    });
  } else {
    recent.forEach((entry) => {
      const ok = Boolean(entry.ok);
      const palette = paletteFor(ok);
      const from = entry.from ?? 'None';
      const transition = ok
        ? `${from} → ${entry.event} → ${entry.to}`
        : `${from} ✕ ${entry.event}`;
      const line = `${formatTick(entry.tick)} · ${entry.pid} · ${ok ? 'OK' : 'BLOCKED'} · ${transition}`;
      content.push(
        richNode(line, {
          font: PDF_FONTS.mono,
          fontSize: 8.2,
          bold: !ok,
          color: palette.color,
          lineHeight: 1.28,
          margin: [0, 0, 0, 1.5],
        }),
      );
    });
  }

  return panel(content, { fill: PDF_COLORS.surfacePanelAlt, padding: 9 });
}

function buildFeedbackPanel(feedback) {
  const content = [
    {
      text: 'LATEST KERNEL FEEDBACK',
      font: PDF_FONTS.mono,
      fontSize: 7.8,
      bold: true,
      color: PDF_COLORS.inkSecondary,
      characterSpacing: 0.3,
    },
  ];

  if (!feedback) {
    content.push({
      text: 'No kernel feedback yet for this snapshot.',
      fontSize: 8.8,
      color: PDF_COLORS.inkSecondary,
      margin: [0, 3, 0, 0],
      lineHeight: 1.25,
    });
    return panel(content, { fill: PDF_COLORS.surfacePanelAlt, padding: 9 });
  }

  const ok = Boolean(feedback.ok);
  const palette = paletteFor(ok);
  const processText = feedback.pid
    ? `${feedback.pid} · ${feedback.processName}`
    : feedback.processName ?? 'None';
  const stateText = feedback.currentState ?? 'None';
  const labelStyle = {
    font: PDF_FONTS.mono,
    fontSize: 7.6,
    bold: true,
    color: PDF_COLORS.inkSecondary,
  };
  const valueStyle = {
    fontSize: 8.6,
    bold: true,
    color: PDF_COLORS.inkPrimary,
  };

  content.push(
    {
      columns: [
        {
          width: '*',
          stack: [chip(ok ? 'ACCEPTED' : 'BLOCKED', { ...palette, size: 8 })],
        },
        {
          width: 'auto',
          text: formatTick(feedback.tick),
          font: PDF_FONTS.mono,
          fontSize: 9,
          bold: true,
          color: palette.color,
          alignment: 'right',
        },
      ],
      columnGap: 6,
      margin: [0, 4, 0, 5],
    },
    {
      text: [
        { text: 'Process: ', ...labelStyle },
        ...richSpans(truncatePdfText(processText, 70), valueStyle),
      ],
      lineHeight: 1.25,
      margin: [0, 0, 0, 1.5],
    },
    {
      text: [
        { text: 'Event: ', ...labelStyle },
        ...richSpans(feedback.event ?? '—', {
          font: PDF_FONTS.mono,
          fontSize: 8.2,
          bold: true,
          color: PDF_COLORS.inkPrimary,
        }),
        { text: '   State: ', ...labelStyle },
        ...richSpans(stateText, valueStyle),
      ],
      lineHeight: 1.25,
      margin: [0, 0, 0, 2.5],
    },
    {
      text: [
        { text: 'Reason: ', ...labelStyle },
        ...richSpans(
          truncatePdfText(feedback.reason, FEEDBACK_REASON_LIMIT),
          { fontSize: 8.3, color: PDF_COLORS.inkPrimary },
        ),
      ],
      lineHeight: 1.25,
    },
    {
      text: [
        { text: 'Valid next: ', ...labelStyle },
        ...richSpans(formatEventList(feedback.validNextEvents, 'None'), {
          font: PDF_FONTS.mono,
          fontSize: 8,
          color: PDF_COLORS.inkPrimary,
        }),
      ],
      lineHeight: 1.25,
      margin: [0, 2.5, 0, 0],
    },
  );

  return panel(content, {
    fill: PDF_COLORS.surfacePanelAlt,
    border: palette.border,
    accent: palette.border,
    padding: 9,
  });
}

export function buildSimulatePdf(snapshot) {
  const { sim, chambers, selectedProcess } = normalizeSimulateSnapshot(snapshot);
  const processes = Array.isArray(sim.processes) ? sim.processes : [];
  const { visible, total, omitted } = selectVisibleProcesses(sim);
  const counts = Object.fromEntries(
    ALL_STATES.map((state) => [state, chambers[state]?.length ?? 0]),
  );
  const running =
    processes.find((proc) => proc.state === PROCESS_STATES.RUNNING) ?? null;
  const ready = formatReadyQueue(sim);
  const selectedText = selectedProcess
    ? `${selectedProcess.pid} ${truncatePdfText(selectedProcess.name, 24)}`
    : 'None';
  const subtitle =
    `${formatTick(sim.tick)} · ${total} ${total === 1 ? 'process' : 'processes'} · ` +
    `CPU: ${running ? `${running.pid} ${truncatePdfText(running.name, 24)}` : 'IDLE'} · Selected: ${selectedText}`;

  const content = [
    compactModeHeader('simulate', subtitle),
    buildSnapshotPanel(sim, selectedProcess, ready),
    compactSectionHeading(
      'Lifecycle Diagram',
      'Five states, outgoing kernel events, and current counts. Spawn enters New via create; Terminated has no outgoing events.',
    ),
    lifecycleLegend({ counts }),
    compactSectionHeading(
      'Processes in Snapshot',
      `${visible.length} shown${omitted.length ? ` · ${omitted.length} omitted` : ''} · up to ${SIMULATE_PROCESS_LIMIT} processes in creation order.`,
    ),
    ...(omitted.length > 0 ? [buildOmittedNotice(total, omitted)] : []),
    ...(visible.length === 0
      ? [
          panel(
            {
              text: 'No processes in this simulation yet. Create a process or load the Guided Demo in Simulate mode.',
              fontSize: 9.2,
              color: PDF_COLORS.inkPrimary,
              lineHeight: 1.3,
            },
            { fill: PDF_COLORS.surfacePanelAlt, padding: 10 },
          ),
        ]
      : [buildProcessesTable(visible, sim)]),
    {
      columns: [
        { width: '*', ...buildEventSummaryPanel(sim, processes) },
        { width: '*', ...buildFeedbackPanel(sim.lastFeedback) },
      ],
      columnGap: 10,
      margin: [0, 12, 0, 0],
    },
  ];

  return createDocDefinition({
    mode: 'simulate',
    title: `CacheOS — Process Lifecycle Lab — Simulate Mode — Simulation Snapshot (${formatTick(sim.tick)})`,
    content,
  });
}
