import { describe, expect, it } from 'vitest';
import {
  applyPdfWordBreaks,
  chip,
  coverBlock,
  createDocDefinition,
  lifecycleLegend,
  makeRunningFooter,
  makeRunningHeader,
  makeTable,
  panel,
  sectionHeading,
  stateChip,
} from '../src/pdf/pdfLayout.js';
import { ALL_STATES } from '../src/engine/processStateMachine.js';
import { PDF_META } from '../src/pdf/pdfMeta.js';
import { PDF_COLORS } from '../src/pdf/pdfTheme.js';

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
    if (typeof node.text === 'string') out.push(node.text);
    else if (node.text !== undefined) collectStrings(node.text, out);
    for (const [key, value] of Object.entries(node)) {
      if (key === 'text') continue;
      if (value && typeof value === 'object') collectStrings(value, out);
    }
  }
  return out;
}

describe('pdfLayout — document definition', () => {
  it('creates an A4 docDefinition with margins, info, styles, and header/footer callbacks', () => {
    const content = [{ text: 'Hello' }];
    const dd = createDocDefinition({ mode: 'simulate', content });
    expect(dd.pageSize).toBe('A4');
    expect(dd.pageOrientation).toBe('portrait');
    expect(dd.pageMargins).toEqual([36, 52, 36, 46]);
    expect(dd.language).toBe('en-US');
    expect(dd.info.title).toContain('CacheOS — Process Lifecycle Lab');
    expect(dd.info.author).toBe(PDF_META.group);
    expect(dd.info.subject.length).toBeGreaterThan(0);
    expect(dd.info.keywords.length).toBeGreaterThan(0);
    expect(dd.info.creator).toBe(PDF_META.title);
    expect(dd.defaultStyle.font).toBe('IBMPlexSans');
    expect(dd.defaultStyle.fontSize).toBe(10);
    expect(dd.styles.heading.bold).toBe(true);
    expect(typeof dd.header).toBe('function');
    expect(typeof dd.footer).toBe('function');
    expect(dd.content).toEqual(content);
  });

  it('supports landscape orientation and custom metadata', () => {
    const dd = createDocDefinition({
      mode: 'learn',
      content: [],
      pageOrientation: 'landscape',
      title: 'Custom title',
      subject: 'Custom subject',
      keywords: 'a, b',
    });
    expect(dd.pageOrientation).toBe('landscape');
    expect(dd.info.title).toBe('Custom title');
    expect(dd.info.subject).toBe('Custom subject');
    expect(dd.info.keywords).toBe('a, b');
  });

  it('throws on an unknown mode', () => {
    expect(() => createDocDefinition({ mode: 'nope', content: [] })).toThrow(
      'Unknown PDF mode',
    );
  });
});

describe('pdfLayout — running header and footer', () => {
  it('renders header branding, mode label, and rule width from pageSize', () => {
    for (const [width, label] of [
      [595.28, 'M1 · Simulate'],
      [841.89, 'M2 · Learn Map'],
      [595.28, 'M3 · Story Mode'],
    ]) {
      const mode = label.startsWith('M1')
        ? 'simulate'
        : label.startsWith('M2')
          ? 'learn'
          : 'story';
      const header = makeRunningHeader(mode, { width });
      const texts = collectStrings(header);
      expect(texts).toContain(PDF_META.courseKicker);
      expect(texts).toContain(PDF_META.title);
      expect(texts).toContain(PDF_META.group);
      expect(texts).toContain(label);
      const line = header.stack[1].canvas[0];
      expect(line.lineWidth).toBe(0.75);
      expect(line.x2).toBeCloseTo(width - 72, 5);
      expect(line.lineColor).toBe(PDF_COLORS.borderSubtle);
    }
  });

  it('renders footer project, group, course/faculty, and Page X of Y', () => {
    const footer = makeRunningFooter('simulate', 2, 7, { width: 595.28 });
    const texts = collectStrings(footer);
    expect(texts).toContain(PDF_META.projectTitle);
    expect(texts).toContain(PDF_META.footerLine);
    expect(texts).toContain(PDF_META.group);
    expect(texts).toContain('Page 2 of 7');
    expect(footer.stack[0].canvas[0].x2).toBeCloseTo(595.28 - 72, 5);
  });
});

describe('pdfLayout — shared content primitives', () => {
  it('makeTable marks repeated headers and unbreakable rows', () => {
    const table = makeTable({
      widths: [40, '*'],
      header: ['A', 'B'],
      rows: [['1', '2']],
    });
    expect(table.table.headerRows).toBe(1);
    expect(table.table.keepWithHeaderRows).toBe(1);
    expect(table.table.dontBreakRows).toBe(true);
    expect(table.table.body).toHaveLength(2);
    expect(table.table.body[0][0].fillColor).toBe(PDF_COLORS.surfaceStep);
    expect(table.table.body[0][0].bold).toBe(true);
  });

  it('makeTable without a header sets zero header rows', () => {
    const table = makeTable({ widths: ['*'], rows: [['only']] });
    expect(table.table.headerRows).toBe(0);
    expect(table.table.keepWithHeaderRows).toBe(0);
    expect(table.table.body).toHaveLength(1);
  });

  it('panel supports fill, border, padding, and optional left accent', () => {
    const plain = panel('Body text', { fill: PDF_COLORS.surfacePanelAlt });
    expect(plain.table.body[0][0].text).toBe('Body text');
    expect(plain.table.body[0][0].fillColor).toBe(PDF_COLORS.surfacePanelAlt);
    expect(plain.layout.vLineWidth(0)).toBe(0.75);

    const accented = panel('Accent', { accent: PDF_COLORS.feedbackErrorBorder });
    expect(accented.layout.vLineWidth(0)).toBe(3);
    expect(accented.layout.vLineColor(0)).toBe(PDF_COLORS.feedbackErrorBorder);
    expect(accented.layout.vLineColor(1)).toBe(PDF_COLORS.borderSubtle);
  });

  it('chip keeps text selectable and styled', () => {
    const badge = chip('OK', {
      bg: PDF_COLORS.feedbackValidBg,
      border: PDF_COLORS.feedbackValidBorder,
      color: PDF_COLORS.feedbackValidInk,
    });
    const cell = badge.table.body[0][0];
    expect(cell.text).toBe('OK');
    expect(cell.fillColor).toBe(PDF_COLORS.feedbackValidBg);
    expect(cell.color).toBe(PDF_COLORS.feedbackValidInk);
    expect(badge.layout.hLineColor()).toBe(PDF_COLORS.feedbackValidBorder);
  });

  it('stateChip renders state palette text without icon artwork and guards null', () => {
    const newChip = stateChip('New');
    expect(newChip.table.body[0][0].text).toBe('S0 · New');
    expect(newChip.table.body[0][0].fillColor).toBe(PDF_COLORS.stateNewBg);
    expect(newChip.table.body[0][0].color).toBe(PDF_COLORS.stateNewInk);

    const tagged = stateChip('Ready', { showShortTag: true });
    expect(tagged.table.body[0][0].text).toBe('S1 · RDY · Ready');

    const guarded = stateChip(null);
    expect(guarded.table.body[0][0].text).toBe('None');
  });

  it('coverBlock and sectionHeading expose mode title, description, and identity', () => {
    const cover = coverBlock('story', { kicker: 'GUIDED WALKTHROUGH · PROCESS P1' });
    const texts = collectStrings(cover);
    expect(texts).toContain('GUIDED WALKTHROUGH · PROCESS P1');
    expect(texts).toContain('Story Mode — Guided Walkthrough: Process P1');
    expect(texts.some((t) => t.includes('Kushagra Singh Tomar'))).toBe(true);
    expect(texts.some((t) => t.includes('Prof. Shruti Lashkari'))).toBe(true);

    const heading = sectionHeading('simulate-summary', 'Simulation Summary', 'Subtitle');
    expect(heading.id).toBe('simulate-summary');
    const headingTexts = collectStrings(heading);
    expect(headingTexts).toContain('SIMULATE SUMMARY');
    expect(headingTexts).toContain('Simulation Summary');
    expect(headingTexts).toContain('Subtitle');
  });

  it('lifecycleLegend renders all five states in ALL_STATES order with strip labels', () => {
    const legend = lifecycleLegend({ counts: { New: 1, Ready: 2, Running: 1, 'Waiting/Blocked': 1, Terminated: 1 } });
    const cells = legend.table.body[0];
    expect(cells).toHaveLength(5);
    expect(cells.map((cell) => cell.stack[1].text)).toEqual([...ALL_STATES]);
    const allText = collectStrings(legend).join(' | ');
    expect(allText).toContain('S0 · NEW (1)');
    expect(allText).toContain('S1 · RDY (2)');
    expect(allText).toContain('S2 · RUN (1)');
    expect(allText).toContain('S3 · WAIT (1)');
    expect(allText).toContain('S4 · EXIT (1)');
    expect(allText).toContain('—admit→');
    expect(allText).toContain('—dispatch→');
    expect(allText).toContain('—timeout / I/O request / exit→');
    expect(allText).toContain('—I/O complete → Ready→');
    expect(allText).toContain('None (final state)');
    expect(cells[0].fillColor).toBe(PDF_COLORS.stateNewBg);
    expect(legend.unbreakable).toBe(true);

    const noCounts = lifecycleLegend();
    expect(collectStrings(noCounts).join(' ')).not.toContain('(1)');
  });

  it('applyPdfWordBreaks marks only overlong unbroken tokens without mutating input', () => {
    const longToken = 'R'.repeat(80);
    const doc = {
      content: [
        { text: `Normal sentence ${longToken} end-marker`, fontSize: 9 },
        {
          table: {
            body: [[[{ text: 'short' }, { text: ['ok ', { text: longToken }] }]]],
          },
        },
        { text: 'leave normal words alone' },
      ],
    };
    const prepared = applyPdfWordBreaks(doc);
    expect(prepared).not.toBe(doc);
    expect(doc.content[0].text).toBe(`Normal sentence ${longToken} end-marker`);
    expect(prepared.content[0].text).toEqual([
      'Normal sentence ',
      { text: longToken, wordBreak: 'break-all' },
      ' end-marker',
    ]);
    expect(prepared.content[0].fontSize).toBe(9);
    expect(prepared.content[1].table.body[0][0][1].text[1].text).toEqual([
      { text: longToken, wordBreak: 'break-all' },
    ]);
    expect(prepared.content[2].text).toBe('leave normal words alone');
  });
});
