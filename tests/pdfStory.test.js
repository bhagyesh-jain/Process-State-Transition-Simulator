import { describe, expect, it } from 'vitest';
import { STORY_STEPS } from '../src/data/lifecycleGuideData.js';
import { ALL_STATES } from '../src/engine/processStateMachine.js';
import { buildStoryPdf, formatStepTransition } from '../src/pdf/buildStoryPdf.js';
import { PDF_COLORS, PDF_FONTS, getStateVisual } from '../src/pdf/pdfTheme.js';

const STORY_SNAPSHOT = JSON.stringify(STORY_STEPS);
const EXPECTED_EVENTS = [
  'meet',
  'create',
  'admit',
  'dispatch',
  'I/O request',
  'I/O complete',
  'dispatch',
  'timeout',
  'dispatch',
  'exit',
];
const EXPECTED_TRANSITIONS = [
  'Pre-creation — not yet a process',
  'Create → New',
  'New → admit → Ready',
  'Ready → dispatch → Running',
  'Running → I/O request → Waiting/Blocked',
  'Waiting/Blocked → I/O complete → Ready',
  'Ready → dispatch → Running',
  'Running → timeout → Ready',
  'Ready → dispatch → Running',
  'Running → exit → Terminated',
];

function collectStrings(node, out = []) {
  if (node === null || node === undefined) return out;
  if (typeof node === 'string' || typeof node === 'number') {
    out.push(String(node));
    return out;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectStrings(item, out);
    return out;
  }
  if (typeof node === 'object') {
    if (node.text !== undefined) collectStrings(node.text, out);
    for (const key of ['stack', 'columns']) {
      if (node[key] !== undefined) collectStrings(node[key], out);
    }
    if (node.table && Array.isArray(node.table.body)) {
      collectStrings(node.table.body, out);
    }
  }
  return out;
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
      if (value && typeof value === 'object') {
        collectObjects(value, predicate, out);
      }
    }
  }
  return out;
}

function findById(doc, id) {
  return collectObjects(doc.content, (node) => node.id === id)[0] ?? null;
}

function cardTexts(stepNumber) {
  const card = findById(doc, `story-step-${stepNumber}`);
  expect(card, `story-step-${stepNumber}`).not.toBeNull();
  return { card, texts: collectStrings(card), joined: collectStrings(card).join('') };
}

const doc = buildStoryPdf();

describe('pdfStory — document setup and data immutability', () => {
  it('creates a single A4 portrait document with shared metadata, header, and footer', () => {
    expect(doc.pageSize).toBe('A4');
    expect(doc.pageOrientation).toBe('portrait');
    expect(doc.pageMargins).toEqual([36, 52, 36, 46]);
    expect(doc.info.title).toContain(
      'Story Mode — Guided Walkthrough: Process P1',
    );
    expect(doc.defaultStyle.font).toBe('IBMPlexSans');
    const header = doc.header(1, 1, { width: 595.28 });
    const headerTexts = collectStrings(header);
    expect(headerTexts).toContain('M3 · Story Mode');
    expect(headerTexts).toContain('Group G3 · Team Cache');
    expect(header.stack[1].canvas[0].x2).toBeCloseTo(595.28 - 72, 5);
    const footer = doc.footer(1, 1, { width: 595.28 });
    const footerTexts = collectStrings(footer);
    expect(footerTexts).toContain('Page 1 of 1');
    expect(footerTexts).toContain(
      'Operating System (CSIT-502) · Prof. Shruti Lashkari',
    );
    expect(footer.stack[0].canvas[0].x2).toBeCloseTo(595.28 - 72, 5);
  });

  it('renders compact mode header and walkthrough heading without a cover block', () => {
    expect(doc.content).toHaveLength(12);
    const headerTexts = collectStrings(doc.content[0]);
    expect(headerTexts).toContain('M3 · STORY MODE');
    expect(headerTexts).toContain(
      'Story Mode — Guided Walkthrough: Process P1',
    );
    expect(headerTexts).toContain(
      'Process P1 · 10 chronological steps · pre-creation → Terminated',
    );
    const headingTexts = collectStrings(doc.content[1]);
    expect(headingTexts).toContain('10-Step Walkthrough');
    expect(doc.content[1].id).toBeUndefined();

    const allTexts = collectStrings(doc.content).join('\n');
    expect(allTexts).not.toContain('GUIDED WALKTHROUGH · PROCESS P1');
    expect(allTexts).not.toContain('Lifecycle Legend');
    expect(allTexts).not.toContain('Replay');
  });

  it('ignores arguments, is deterministic, and never mutates STORY_STEPS', () => {
    const again = buildStoryPdf({ stepIndex: 6, autoplay: true });
    expect(JSON.stringify(again.content)).toBe(JSON.stringify(doc.content));
    expect(JSON.stringify(STORY_STEPS)).toBe(STORY_SNAPSHOT);
    expect(STORY_STEPS).toHaveLength(10);
  });
});

describe('pdfStory — 10-step single-page walkthrough', () => {
  it('renders all 10 unbreakable cards on one page in exact data order', () => {
    const cards = doc.content.slice(2);
    expect(cards).toHaveLength(10);
    cards.forEach((card, index) => {
      const step = STORY_STEPS[index];
      expect(card.id).toBe(`story-step-${step.stepNumber}`);
      expect(card.unbreakable).toBe(true);
      expect(card.margin).toEqual([0, 0, 0, 2]);
    });
    expect(
      collectObjects(doc.content, (node) => node.pageBreak !== undefined),
    ).toHaveLength(0);
    expect(
      collectObjects(doc.content, (node) => /^story-step-\d+$/.test(node.id ?? '')),
    ).toHaveLength(10);
  });

  it('lists steps 01-10 in exact order with raw events, titles, and states', () => {
    STORY_STEPS.forEach((step, index) => {
      const { texts, joined } = cardTexts(step.stepNumber);
      const prefix = `${String(step.stepNumber).padStart(2, '0')} · `;
      expect(texts).toContain(prefix);
      expect(texts).toContain(step.title);
      expect(joined).toContain(`${prefix}${step.title}`);
      expect(texts).toContain(EXPECTED_EVENTS[index]);
      expect(joined).toContain(EXPECTED_TRANSITIONS[index]);

      if (step.state) {
        const visual = getStateVisual(step.state);
        expect(texts).toContain(`${visual.code} · ${step.state}`);
        expect(texts).not.toContain('Not Created Yet');
      } else {
        expect(texts).toContain('Not Created Yet');
      }
    });
    expect(collectStrings(doc.content).join('\n')).not.toMatch(
      /\bnull\b|\bundefined\b/,
    );
  });

  it('distinguishes duplicate Dispatched / Running titles by step number', () => {
    for (const [stepNumber, prefix] of [
      [4, '04 · '],
      [7, '07 · '],
      [9, '09 · '],
    ]) {
      const { texts, joined } = cardTexts(stepNumber);
      expect(texts).toContain(prefix);
      expect(joined).toContain(`${prefix}Dispatched / Running`);
      expect(texts).toContain(`${getStateVisual('Running').code} · Running`);
      expect(texts).toContain('dispatch');
    }
    expect(STORY_STEPS[3].title).toBe('Dispatched / Running');
    expect(STORY_STEPS[6].title).toBe('Dispatched / Running');
    expect(STORY_STEPS[8].title).toBe('Dispatched / Running');
  });
});

describe('pdfStory — formatStepTransition and step card content', () => {
  it('formats step transitions without literal null/undefined', () => {
    expect(
      formatStepTransition({ event: null, prevState: null, state: null }),
    ).toBe('Pre-creation — not yet a process');
    expect(
      formatStepTransition({ event: undefined, prevState: null, state: null }),
    ).toBe('Pre-creation — not yet a process');
    expect(
      formatStepTransition({ event: 'create', prevState: null, state: 'New' }),
    ).toBe('Create → New');
    expect(
      formatStepTransition({
        event: 'admit',
        prevState: 'New',
        state: 'Ready',
      }),
    ).toBe('New → admit → Ready');
    expect(
      formatStepTransition({
        event: 'I/O request',
        prevState: 'Running',
        state: 'Waiting/Blocked',
      }),
    ).toBe('Running → I/O request → Waiting/Blocked');
    STORY_STEPS.forEach((step, index) => {
      const line = formatStepTransition(step);
      expect(line).toBe(EXPECTED_TRANSITIONS[index]);
      expect(line).not.toMatch(/\bnull\b|\bundefined\b/);
    });
  });

  it('renders step 1 with null-state guards, pre-creation chips, and neutral accent', () => {
    const step = STORY_STEPS[0];
    const { card, texts, joined } = cardTexts(1);

    expect(step.state).toBeNull();
    expect(step.prevState).toBeNull();
    expect(step.event).toBeNull();
    expect(texts).toContain('01 · ');
    expect(texts).toContain('Meet P1');
    expect(texts).toContain('meet');
    expect(texts).toContain('Pre-creation — not yet a process');
    expect(texts).toContain('Not Created Yet');
    expect(texts).toContain(step.sentence);
    expect(texts).toContain(step.technicalTerm);
    expect(texts).toContain('Technical term: ');
    expect(texts).toContain('   Valid next: ');
    expect(texts).toContain('create');
    expect(joined).not.toContain('P1 · worker');
    expect(joined).not.toContain('ACTIVE');
    expect(joined).not.toMatch(/\bnull\b|\bundefined\b/);

    expect(card.table.body[0][0].fillColor).toBe(PDF_COLORS.surfaceCard);
    expect(card.layout.vLineWidth(0)).toBe(3);
    expect(card.layout.vLineColor(0)).toBe(PDF_COLORS.borderInk);
  });

  it('renders every card with verbatim narrative, technical term, transition, and valid-next events', () => {
    STORY_STEPS.forEach((step, index) => {
      const { card, texts, joined } = cardTexts(step.stepNumber);
      const expectedValidNext = step.validNextEvents.length
        ? step.validNextEvents.join(', ')
        : 'None (Terminated)';

      expect(texts).toContain(step.title);
      expect(texts).toContain(EXPECTED_EVENTS[index]);
      expect(texts).toContain(EXPECTED_TRANSITIONS[index]);
      expect(texts).toContain('Technical term: ');
      expect(texts).toContain('   Valid next: ');
      expect(texts).toContain(step.sentence);
      expect(texts).toContain(step.technicalTerm);
      expect(texts).toContain(expectedValidNext);
      expect(texts).toContain(expectedValidNext);
      expect(joined).not.toMatch(/\bnull\b|\bundefined\b/);

      const expectedAccent = step.state
        ? getStateVisual(step.state).border
        : PDF_COLORS.borderInk;
      expect(card.table.body[0][0].fillColor).toBe(PDF_COLORS.surfaceCard);
      expect(card.layout.vLineWidth(0)).toBe(3);
      expect(card.layout.vLineColor(0)).toBe(expectedAccent);

      if (step.state) {
        const visual = getStateVisual(step.state);
        expect(texts).toContain(`${visual.code} · ${step.state}`);
        expect(joined).not.toContain('Not Created Yet');
      } else {
        expect(texts).toContain('Not Created Yet');
      }
    });
  });

  it('keeps step 5 title/state pair and step 10 empty valid-next sentinel', () => {
    const { texts: texts5, joined: joined5 } = cardTexts(5);
    expect(texts5).toContain('05 · ');
    expect(texts5).toContain('I/O Request / Waiting');
    expect(joined5).toContain('05 · I/O Request / Waiting');
    expect(texts5).toContain(`${getStateVisual('Waiting/Blocked').code} · Waiting/Blocked`);
    expect(joined5).toContain('Waiting/Blocked');
    expect(texts5).toContain('I/O request');
    expect(texts5).toContain('I/O complete');
    expect(texts5).toContain('Running → I/O request → Waiting/Blocked');

    const { texts: texts10, joined: joined10 } = cardTexts(10);
    expect(joined10).toContain('10 · Exit / Terminated');
    expect(texts10).toContain('None (Terminated)');
    expect(texts10).toContain(`${getStateVisual('Terminated').code} · Terminated`);
    expect(joined10).toContain('Running → exit → Terminated');
    expect(texts10).toContain('   Valid next: ');
    expect(STORY_STEPS[9].validNextEvents).toEqual([]);
  });

  it('keeps every required learning detail and omits legend or appendix content', () => {
    const allVisible = collectStrings(doc.content).join('\n');
    for (const step of STORY_STEPS) {
      expect(allVisible).toContain(step.sentence);
      expect(allVisible).toContain(step.technicalTerm);
      expect(allVisible).toContain(
        step.validNextEvents.length
          ? step.validNextEvents.join(', ')
          : 'None (Terminated)',
      );
    }
    for (const state of ALL_STATES) {
      const visual = getStateVisual(state);
      expect(allVisible).toContain(`${visual.code} · ${state}`);
    }
    expect(allVisible).not.toMatch(/\bnull\b|\bundefined\b/);
    expect(allVisible).not.toContain('P1 · worker');
    expect(allVisible).not.toContain('ACTIVE');
    expect(STORY_STEPS[0].event).toBeNull();
    expect(STORY_STEPS[0].state).toBeNull();
    expect(STORY_STEPS[0].prevState).toBeNull();
    expect(doc.content).toHaveLength(12);
    expect(JSON.stringify(STORY_STEPS)).toBe(STORY_SNAPSHOT);
  });

  it('uses the sans font for the pre-creation chip and mono for the transition line', () => {
    const step1 = findById(doc, 'story-step-1');
    const preCreationChip = collectObjects(
      step1,
      (node) => node.table?.body?.[0]?.[0]?.text === 'Not Created Yet',
    )[0];
    expect(preCreationChip).toBeDefined();
    const chipCell = preCreationChip.table.body[0][0];
    expect(chipCell.font).toBe(PDF_FONTS.sans);
    expect(chipCell.fontSize).toBe(8);
    expect(chipCell.fillColor).toBe(PDF_COLORS.surfaceStep);
    expect(chipCell.color).toBe(PDF_COLORS.inkPrimary);

    const transitionLine = collectObjects(
      step1,
      (node) =>
        Array.isArray(node.text) &&
        node.text.some((span) => span.text === 'Pre-creation — not yet a process'),
    )[0];
    expect(transitionLine).toBeDefined();
    expect(transitionLine.text[0].font).toBe(PDF_FONTS.mono);
    expect(transitionLine.text[0].bold).toBe(true);
  });
});
