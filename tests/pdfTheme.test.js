import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  PDF_COLORS,
  PDF_CREATE_OPTIONS,
  PDF_FONTS,
  PDF_STATE_COLORS,
  getStateVisual,
} from '../src/pdf/pdfTheme.js';
import {
  LIFECYCLE_STRIP,
  PDF_FILENAMES,
  PDF_META,
  PDF_MODES,
} from '../src/pdf/pdfMeta.js';
import { ALL_STATES } from '../src/engine/processStateMachine.js';
import {
  createGuidedDemo,
  createInitialSimulation,
  getProcessesByChamber,
} from '../src/engine/processSimulator.js';
import {
  buildModeDocument,
  exportModePdf,
  getPdfFileName,
} from '../src/pdf/index.js';
import { buildSimulatePdf } from '../src/pdf/buildSimulatePdf.js';
import { buildLearnMapPdf } from '../src/pdf/buildLearnMapPdf.js';
import { buildStoryPdf } from '../src/pdf/buildStoryPdf.js';
import {
  formatEventList,
  formatTick,
  normalizePdfText,
  richText,
} from '../src/pdf/pdfLayout.js';

function readTokens() {
  const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
  const tokens = {};
  for (const match of css.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/gi)) {
    tokens[match[1]] = match[2].trim();
  }
  return tokens;
}

describe('pdfTheme — resolved palette parity with tokens.css', () => {
  const tokens = readTokens();

  it('mirrors every surface, ink, border, state, feedback, and CPU token', () => {
    const pairs = [
      ['--surface-canvas', PDF_COLORS.surfaceCanvas],
      ['--surface-step', PDF_COLORS.surfaceStep],
      ['--surface-panel-alt', PDF_COLORS.surfacePanelAlt],
      ['--surface-card', PDF_COLORS.surfaceCard],
      ['--grid-minor', PDF_COLORS.gridMinor],
      ['--grid-major', PDF_COLORS.gridMajor],
      ['--ink-primary', PDF_COLORS.inkPrimary],
      ['--ink-secondary', PDF_COLORS.inkSecondary],
      ['--border-ink', PDF_COLORS.borderInk],
      ['--border-subtle', PDF_COLORS.borderSubtle],
      ['--shadow-step', PDF_COLORS.shadowStep],
      ['--focus-ring', PDF_COLORS.focusRing],
      ['--state-new-bg', PDF_COLORS.stateNewBg],
      ['--state-new-border', PDF_COLORS.stateNewBorder],
      ['--state-new-ink', PDF_COLORS.stateNewInk],
      ['--state-ready-bg', PDF_COLORS.stateReadyBg],
      ['--state-ready-border', PDF_COLORS.stateReadyBorder],
      ['--state-ready-ink', PDF_COLORS.stateReadyInk],
      ['--state-running-bg', PDF_COLORS.stateRunningBg],
      ['--state-running-border', PDF_COLORS.stateRunningBorder],
      ['--state-running-ink', PDF_COLORS.stateRunningInk],
      ['--state-waiting-bg', PDF_COLORS.stateWaitingBg],
      ['--state-waiting-border', PDF_COLORS.stateWaitingBorder],
      ['--state-waiting-ink', PDF_COLORS.stateWaitingInk],
      ['--state-terminated-bg', PDF_COLORS.stateTerminatedBg],
      ['--state-terminated-border', PDF_COLORS.stateTerminatedBorder],
      ['--state-terminated-ink', PDF_COLORS.stateTerminatedInk],
      ['--feedback-error-bg', PDF_COLORS.feedbackErrorBg],
      ['--feedback-error-border', PDF_COLORS.feedbackErrorBorder],
      ['--feedback-error-ink', PDF_COLORS.feedbackErrorInk],
      ['--feedback-valid-bg', PDF_COLORS.feedbackValidBg],
      ['--feedback-valid-border', PDF_COLORS.feedbackValidBorder],
      ['--feedback-valid-ink', PDF_COLORS.feedbackValidInk],
      ['--cpu-live', PDF_COLORS.cpuLive],
    ];
    for (const [token, value] of pairs) {
      expect(tokens[token], token).toBe(value);
    }
  });

  it('resolves state visuals for all five states and null for null', () => {
    expect(getStateVisual(null)).toBeNull();
    expect(getStateVisual('Unknown')).toBeNull();
    for (const state of ALL_STATES) {
      const visual = getStateVisual(state);
      expect(visual).not.toBeNull();
      expect(visual.state).toBe(state);
      expect(visual.code).toMatch(/^S\d$/);
      expect(visual.shortTag.length).toBeGreaterThan(0);
      expect(visual.subtitle.length).toBeGreaterThan(0);
      expect(visual.emptyText.length).toBeGreaterThan(0);
      expect(visual.bg).toBe(PDF_STATE_COLORS[state].bg);
      expect(visual.border).toBe(PDF_STATE_COLORS[state].border);
      expect(visual.ink).toBe(PDF_STATE_COLORS[state].ink);
    }
  });

  it('declares the exact PDF font family names and create options', () => {
    expect(PDF_FONTS).toEqual({ sans: 'IBMPlexSans', mono: 'JetBrainsMono' });
    expect(PDF_CREATE_OPTIONS).toEqual({ unbreakableOverflow: 'allowBreak' });
    expect(Object.isFrozen(PDF_CREATE_OPTIONS)).toBe(true);
  });
});

describe('pdfMeta — shared branding and filenames', () => {
  it('pins verified branding strings including the corrected assignment name', () => {
    expect(PDF_META.courseKicker).toBe(
      'Operating System (CSIT-502) · OS Innovative Practice Assignment',
    );
    expect(PDF_META.courseKicker).not.toContain('Intensive');
    expect(PDF_META.title).toBe('CacheOS — Process Lifecycle Lab');
    expect(PDF_META.projectTitle).toBe('CacheOS — Process State Transition Simulator');
    expect(PDF_META.group).toBe('Group G3 · Team Cache');
    expect(PDF_META.topic).toBe('Topic: Process State Transition Simulator');
    expect(PDF_META.team).toEqual([
      'Kushagra Singh Tomar',
      'Bhagyesh Jain',
      'Harshit Singhi',
      'Aanchal Gupta',
    ]);
    expect(PDF_META.faculty).toBe('Prof. Shruti Lashkari');
    expect(PDF_META.footerLine).toBe(
      'Operating System (CSIT-502) · Prof. Shruti Lashkari',
    );
  });

  it('defines all modes with codes and titles', () => {
    expect(PDF_MODES.simulate.code).toBe('M1');
    expect(PDF_MODES.learn.code).toBe('M2');
    expect(PDF_MODES.story.code).toBe('M3');
    expect(PDF_MODES.simulate.modeTitle).toBe('Simulate Mode — Simulation Snapshot');
    expect(PDF_MODES.learn.modeTitle).toBe('Learn Map — Process Lifecycle Blueprint');
    expect(PDF_MODES.story.modeTitle).toBe(
      'Story Mode — Guided Walkthrough: Process P1',
    );
  });

  it('mirrors the lifecycle strip in ALL_STATES order', () => {
    expect(LIFECYCLE_STRIP.map((entry) => entry.state)).toEqual(ALL_STATES);
    expect(LIFECYCLE_STRIP.map((entry) => entry.event)).toEqual([
      'admit',
      'dispatch',
      'timeout / I/O request / exit',
      'I/O complete → Ready',
      null,
    ]);
  });

  it('defines deterministic filename constants', () => {
    expect(PDF_FILENAMES.learn).toBe('CacheOS-LearnMap.pdf');
    expect(PDF_FILENAMES.story).toBe('CacheOS-StoryMode-P1.pdf');
    expect(PDF_FILENAMES.simulatePrefix).toBe('CacheOS-Simulate-t');
    expect(PDF_FILENAMES.extension).toBe('.pdf');
  });
});

describe('pdfLayout text helpers', () => {
  it('normalizePdfText handles nullish values, line endings, controls, and non-BMP text', () => {
    expect(normalizePdfText(null)).toBe('');
    expect(normalizePdfText(undefined)).toBe('');
    expect(normalizePdfText(42)).toBe('42');
    expect(normalizePdfText('a\r\nb\rc')).toBe('a\nb\nc');
    expect(normalizePdfText('safe\ttext\nnext')).toBe('safe\ttext\nnext');
    expect(normalizePdfText('bad\u0000\u0007\u001f')).toBe('bad');
    expect(normalizePdfText('emoji 😀 here')).toBe('emoji \uFFFD here');
    expect(normalizePdfText('a\uD800b')).toBe('a\uFFFDb');
    expect(normalizePdfText('→ ✕ — · ✓ × … “smart” ‘quotes’')).toBe(
      '→ ✕ — · ✓ × … “smart” ‘quotes’',
    );
  });

  it('richText emits the ✕ glyph only in a mono span and preserves surrounding text', () => {
    const spans = richText('Blocked Jump: New ✕ Running');
    expect(Array.isArray(spans)).toBe(true);
    const crossSpans = spans.filter((span) => span.text === '✕');
    expect(crossSpans).toHaveLength(1);
    expect(crossSpans[0].font).toBe('JetBrainsMono');
    expect(spans.map((span) => span.text).join('')).toBe('Blocked Jump: New ✕ Running');
    for (const span of spans) {
      if (span.text !== '✕') expect(span.font).toBeUndefined();
    }
    expect(richText('No cross here')).toBe('No cross here');
    expect(richText('')).toBe('');
    const withStyle = richText('A ✕ B', { fontSize: 9, color: '#000000' });
    expect(withStyle.find((span) => span.text === '✕').font).toBe('JetBrainsMono');
    expect(withStyle.find((span) => span.text === 'A ').fontSize).toBe(9);
  });

  it('formatTick pads to two digits and preserves larger numbers', () => {
    expect(formatTick(0)).toBe('t=00');
    expect(formatTick(2)).toBe('t=02');
    expect(formatTick(16)).toBe('t=16');
    expect(formatTick(100)).toBe('t=100');
    expect(formatTick(123)).toBe('t=123');
  });

  it('formatEventList joins arrays and falls back for empty or invalid input', () => {
    expect(formatEventList(['admit', 'dispatch'])).toBe('admit, dispatch');
    expect(formatEventList([])).toBe('None');
    expect(formatEventList(null)).toBe('None');
    expect(formatEventList(undefined, 'None (Terminated)')).toBe('None (Terminated)');
    expect(formatEventList([], 'None (final state)')).toBe('None (final state)');
  });
});

describe('pdf index — filenames, mode dispatch, and lazy export entry', () => {
  function makeSnapshot(sim) {
    return {
      sim,
      chambers: getProcessesByChamber(sim),
      selectedProcess:
        sim.processes.find((proc) => proc.pid === sim.selectedPid) ?? null,
    };
  }

  it('builds deterministic filenames for all modes with raw Simulate tick', () => {
    const makeTickPayload = (tick) => ({ sim: { tick } });
    expect(getPdfFileName('simulate', makeTickPayload(0))).toBe(
      'CacheOS-Simulate-t0.pdf',
    );
    expect(getPdfFileName('simulate', makeTickPayload(16))).toBe(
      'CacheOS-Simulate-t16.pdf',
    );
    expect(getPdfFileName('simulate', makeTickPayload(123))).toBe(
      'CacheOS-Simulate-t123.pdf',
    );
    expect(getPdfFileName('simulate', undefined)).toBe(
      'CacheOS-Simulate-t0.pdf',
    );
    expect(getPdfFileName('simulate', {})).toBe('CacheOS-Simulate-t0.pdf');
    expect(getPdfFileName('learn', undefined)).toBe('CacheOS-LearnMap.pdf');
    expect(getPdfFileName('learn', { sim: { tick: 999 } })).toBe(
      'CacheOS-LearnMap.pdf',
    );
    expect(getPdfFileName('story', undefined)).toBe(
      'CacheOS-StoryMode-P1.pdf',
    );
    expect(getPdfFileName('story', { sim: { tick: 999 } })).toBe(
      'CacheOS-StoryMode-P1.pdf',
    );
  });

  it('throws the exact unknown-mode error for filenames and dispatch', async () => {
    for (const mode of ['unknown', '', null, undefined, 'Simulate']) {
      expect(() => getPdfFileName(mode, {})).toThrow(
        new Error(`Unknown PDF mode: ${mode}`),
      );
      expect(() => buildModeDocument(mode, {})).toThrow(
        new Error(`Unknown PDF mode: ${mode}`),
      );
      await expect(exportModePdf(mode, {})).rejects.toThrow(
        `Unknown PDF mode: ${mode}`,
      );
    }
  });

  it('dispatches simulate snapshots to buildSimulatePdf', () => {
    const initial = makeSnapshot(createInitialSimulation());
    const emptyDoc = buildModeDocument('simulate', initial);
    expect(JSON.stringify(emptyDoc.content)).toBe(
      JSON.stringify(buildSimulatePdf(initial).content),
    );
    expect(emptyDoc.pageOrientation).toBe('portrait');
    expect(emptyDoc.info.title).toContain('Simulate Mode — Simulation Snapshot');

    const guided = makeSnapshot(createGuidedDemo());
    const guidedDoc = buildModeDocument('simulate', guided);
    expect(JSON.stringify(guidedDoc.content)).toBe(
      JSON.stringify(buildSimulatePdf(guided).content),
    );
    expect(JSON.stringify(guidedDoc.content)).toContain('t=16');
    expect(
      getPdfFileName('simulate', { sim: createGuidedDemo() }),
    ).toBe('CacheOS-Simulate-t16.pdf');
  });

  it('dispatches learn and story modes and ignores any payload', () => {
    const learnDoc = buildModeDocument('learn');
    const storyDoc = buildModeDocument('story');
    const payload = {
      sim: createGuidedDemo(),
      chambers: null,
      selectedProcess: { pid: 'P1' },
    };
    const learnAgain = buildModeDocument('learn', payload);
    const storyAgain = buildModeDocument('story', payload);

    expect(JSON.stringify(learnDoc.content)).toBe(
      JSON.stringify(buildLearnMapPdf().content),
    );
    expect(JSON.stringify(storyDoc.content)).toBe(
      JSON.stringify(buildStoryPdf().content),
    );
    expect(JSON.stringify(learnAgain.content)).toBe(
      JSON.stringify(learnDoc.content),
    );
    expect(JSON.stringify(storyAgain.content)).toBe(
      JSON.stringify(storyDoc.content),
    );
    expect(learnDoc.pageOrientation).toBe('landscape');
    expect(storyDoc.pageOrientation).toBe('portrait');
    expect(learnDoc.info.title).toContain('Learn Map — Process Lifecycle Blueprint');
    expect(storyDoc.info.title).toContain(
      'Story Mode — Guided Walkthrough: Process P1',
    );
  });
});
