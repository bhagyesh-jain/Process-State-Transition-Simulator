import { describe, expect, it } from 'vitest';
import {
  INVALID_JUMP_EXAMPLES,
  LEARN_MAP_EDGES,
  LEARN_MAP_NODES,
  STATE_GUIDE,
} from '../src/data/lifecycleGuideData.js';
import { ALL_STATES } from '../src/engine/processStateMachine.js';
import {
  buildArrowHeadPolygon,
  buildLearnMapLegendSvg,
  buildLearnMapPdf,
  buildLearnMapSvg,
  escapeXml,
} from '../src/pdf/buildLearnMapPdf.js';
import { PDF_COLORS, PDF_FONTS, getStateVisual } from '../src/pdf/pdfTheme.js';

function parseAttrs(attrString) {
  const attrs = {};
  for (const match of attrString.matchAll(/([a-zA-Z0-9:-]+)="([^"]*)"/g)) {
    attrs[match[1]] = match[2];
  }
  return attrs;
}

function extractTags(svg, tagName) {
  const regex = new RegExp(`<${tagName}\\b([^>]*?)(?:/>|>([\\s\\S]*?)</${tagName}>)`, 'g');
  return [...svg.matchAll(regex)].map((match) => ({
    attrs: parseAttrs(match[1]),
    content: match[2] ?? null,
    raw: match[0],
  }));
}

function extractTexts(svg) {
  return extractTags(svg, 'text').map((entry) => ({
    ...entry,
    text: entry.content,
  }));
}

function countMatches(string, pattern) {
  return (string.match(pattern) ?? []).length;
}

const mapSvg = buildLearnMapSvg();
const legendSvg = buildLearnMapLegendSvg();

describe('pdfLearnMap SVG — document structure and forbidden constructs', () => {
  it('emits a complete 980x520 root with panel-alt background and no forbidden constructs', () => {
    expect(mapSvg.startsWith('<svg ')).toBe(true);
    expect(mapSvg.endsWith('</svg>')).toBe(true);
    expect(mapSvg).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(mapSvg).toContain('width="980"');
    expect(mapSvg).toContain('height="520"');
    expect(mapSvg).toContain('viewBox="0 0 980 520"');
    expect(mapSvg).toContain('font-family="IBMPlexSans"');
    expect(mapSvg).toContain(
      `<rect x="0" y="0" width="980" height="520" fill="${PDF_COLORS.surfacePanelAlt}"/>`,
    );
    for (const forbidden of [
      '<marker',
      '<defs',
      '<use',
      '<style',
      'foreignObject',
      '<animate',
      '<script',
      'var(--',
      'transparent',
      'href=',
    ]) {
      expect(mapSvg, forbidden).not.toContain(forbidden);
    }
    expect(countMatches(mapSvg, /<svg\b/g)).toBe(1);
  });

  it('sets an explicit allowed font-family on every text element and keeps ✕ in mono only', () => {
    const texts = extractTexts(mapSvg);
    expect(texts.length).toBe(25);
    for (const entry of texts) {
      expect([PDF_FONTS.sans, PDF_FONTS.mono]).toContain(entry.attrs['font-family']);
      if (entry.text.includes('✕')) {
        expect(entry.attrs['font-family']).toBe(PDF_FONTS.mono);
      }
    }
  });

  it('escapes XML text and attribute characters', () => {
    expect(escapeXml(`A & B <x> "q" 's'`)).toBe(
      'A &amp; B &lt;x&gt; &quot;q&quot; &apos;s&apos;',
    );
    expect(escapeXml(null)).toBe('');
    expect(escapeXml(undefined)).toBe('');
    expect(escapeXml(12)).toBe('12');
    expect(escapeXml('ok 😀')).toBe('ok \uFFFD');
  });
});

describe('pdfLearnMap SVG — spawn, arrows, badges, nodes', () => {
  it('draws the spawn circle at (30, 208, r=8) and enlarged SPAWN label at (30, 238)', () => {
    const circles = extractTags(mapSvg, 'circle');
    expect(circles).toHaveLength(1);
    expect(circles[0].attrs).toMatchObject({
      cx: '30',
      cy: '208',
      r: '8',
      fill: PDF_COLORS.surfaceCard,
      stroke: PDF_COLORS.borderInk,
      'stroke-width': '2',
    });
    const spawnText = extractTexts(mapSvg).find((entry) => entry.text === 'SPAWN');
    expect(spawnText).toBeDefined();
    expect(spawnText.attrs).toMatchObject({
      x: '30',
      y: '238',
      'text-anchor': 'middle',
      'font-family': PDF_FONTS.mono,
      'font-size': '17',
      'font-weight': '700',
      fill: PDF_COLORS.inkSecondary,
    });
  });

  it('renders both blocked jumps in data order with dashed paths, arrowheads, and enlarged ✕ BLOCKED badges', () => {
    expect(INVALID_JUMP_EXAMPLES).toHaveLength(2);
    const paths = extractTags(mapSvg, 'path');
    const blockedPaths = paths.filter(
      (path) => path.attrs.stroke === PDF_COLORS.feedbackErrorBorder,
    );
    expect(blockedPaths).toHaveLength(2);
    expect(blockedPaths.map((path) => path.attrs.d)).toEqual(
      INVALID_JUMP_EXAMPLES.map((jump) => jump.d),
    );
    for (const path of blockedPaths) {
      expect(path.attrs).toMatchObject({
        fill: 'none',
        'stroke-width': '2',
        'stroke-dasharray': '6 6',
      });
    }
    const blockedTexts = extractTexts(mapSvg).filter((entry) => entry.text === '✕ BLOCKED');
    expect(blockedTexts).toHaveLength(2);
    for (const entry of blockedTexts) {
      expect(entry.attrs).toMatchObject({
        x: '0',
        y: '5',
        'text-anchor': 'middle',
        'font-family': PDF_FONTS.mono,
        'font-size': '15',
        'font-weight': '700',
        fill: PDF_COLORS.feedbackErrorInk,
      });
    }
    for (const jump of INVALID_JUMP_EXAMPLES) {
      expect(mapSvg).toContain(
        `<g transform="translate(${jump.crossX},${jump.crossY})">`,
      );
      expect(mapSvg).toContain(
        `<rect x="-50" y="-16" width="100" height="30" rx="2" fill="${PDF_COLORS.surfaceCard}" stroke="${PDF_COLORS.feedbackErrorBorder}" stroke-width="1.5"/>`,
      );
    }
    const blockedIndexes = blockedPaths.map((path) => mapSvg.indexOf(path.raw));
    expect(blockedIndexes[0]).toBeLessThan(blockedIndexes[1]);
  });

  it('renders all 7 valid arrows in data order with enlarged label badges and mono labels', () => {
    expect(LEARN_MAP_EDGES).toHaveLength(7);
    const paths = extractTags(mapSvg, 'path');
    const validPaths = paths.filter((path) => path.attrs.stroke === PDF_COLORS.borderInk);
    expect(validPaths).toHaveLength(7);
    expect(validPaths.map((path) => path.attrs.d)).toEqual(
      LEARN_MAP_EDGES.map((edge) => edge.d),
    );
    for (const path of validPaths) {
      expect(path.attrs).toMatchObject({
        fill: 'none',
        'stroke-width': '2',
      });
      expect(path.attrs['stroke-dasharray']).toBeUndefined();
    }
    const indexes = validPaths.map((path) => mapSvg.indexOf(path.raw));
    for (let i = 1; i < indexes.length; i += 1) {
      expect(indexes[i]).toBeGreaterThan(indexes[i - 1]);
    }
    const texts = extractTexts(mapSvg);
    for (const edge of LEARN_MAP_EDGES) {
      expect(mapSvg).toContain(
        `<g transform="translate(${edge.labelX},${edge.labelY})">`,
      );
      const labelText = texts.find(
        (entry) => entry.text === edge.label && entry.attrs['font-size'] === '15',
      );
      expect(labelText, edge.label).toBeDefined();
      expect(labelText.attrs).toMatchObject({
        x: '0',
        y: '5',
        'text-anchor': 'middle',
        'font-family': PDF_FONTS.mono,
        'font-size': '15',
        'font-weight': '700',
        fill: PDF_COLORS.inkPrimary,
      });
      expect(mapSvg).toContain(
        `<rect x="-62" y="-15" width="124" height="30" rx="2" fill="${PDF_COLORS.surfaceCard}" stroke="${PDF_COLORS.borderSubtle}" stroke-width="1"/>`,
      );
    }
  });

  it('uses exactly 9 explicit arrowhead polygons (7 valid + 2 blocked) and no marker references', () => {
    const polygons = extractTags(mapSvg, 'polygon');
    expect(polygons).toHaveLength(9);
    const validHeads = polygons.filter(
      (polygon) => polygon.attrs.fill === PDF_COLORS.borderInk,
    );
    const blockedHeads = polygons.filter(
      (polygon) => polygon.attrs.fill === PDF_COLORS.feedbackErrorBorder,
    );
    expect(validHeads).toHaveLength(7);
    expect(blockedHeads).toHaveLength(2);
    for (const polygon of polygons) {
      expect(polygon.attrs.points.split(' ')).toHaveLength(3);
    }
    expect(mapSvg).not.toContain('marker-');
    expect(mapSvg).not.toContain('url(#');
  });

  it('draws all five state nodes at their data coordinates with enlarged typography and colors', () => {
    expect(LEARN_MAP_NODES).toHaveLength(5);
    const texts = extractTexts(mapSvg);
    for (const node of LEARN_MAP_NODES) {
      const visual = getStateVisual(node.state);
      expect(visual).not.toBeNull();
      expect(mapSvg).toContain(
        `<rect x="${node.x + 2}" y="${node.y + 2}" width="${node.w}" height="${node.h}" rx="4" fill="${PDF_COLORS.shadowStep}"/>`,
      );
      expect(mapSvg).toContain(
        `<rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="4" fill="${PDF_COLORS.surfaceCard}" stroke="${visual.border}" stroke-width="1.5"/>`,
      );
      expect(mapSvg).toContain(
        `<rect x="${node.x}" y="${node.y}" width="6" height="${node.h}" rx="2" fill="${visual.border}"/>`,
      );

      const codeText = texts.find(
        (entry) => entry.text === `${node.code} · ${visual.shortTag}`,
      );
      expect(codeText, node.state).toBeDefined();
      expect(codeText.attrs).toMatchObject({
        x: String(node.x + 15),
        y: String(node.y + 22),
        'font-family': PDF_FONTS.mono,
        'font-size': '16',
        'font-weight': '700',
        fill: visual.ink,
      });

      const nameText = texts.find(
        (entry) => entry.text === node.state && entry.attrs['font-size'] === '22',
      );
      expect(nameText, node.state).toBeDefined();
      expect(nameText.attrs).toMatchObject({
        x: String(node.x + 15),
        y: String(node.y + 47),
        'font-family': PDF_FONTS.sans,
        'font-size': '22',
        'font-weight': '700',
        fill: PDF_COLORS.inkPrimary,
      });

      const analogyText = texts.find((entry) => entry.text === node.analogyShort);
      expect(analogyText, node.analogyShort).toBeDefined();
      expect(analogyText.attrs).toMatchObject({
        x: String(node.x + 15),
        y: String(node.y + 70),
        'font-family': PDF_FONTS.mono,
        'font-size': '15',
        'font-weight': '500',
        fill: PDF_COLORS.inkSecondary,
      });
    }
    const stateGroups = extractTags(mapSvg, 'g').filter(
      (group) => group.attrs['data-state'] !== undefined,
    );
    expect(stateGroups.map((group) => group.attrs['data-state'])).toEqual([...ALL_STATES]);
    expect(mapSvg).not.toContain('P1 · worker');
    expect(mapSvg).not.toContain('ACTIVE');
  });

  it('keeps map text deterministic across calls', () => {
    expect(buildLearnMapSvg()).toBe(mapSvg);
    expect(buildLearnMapSvg()).toBe(buildLearnMapSvg());
  });
});

describe('pdfLearnMap SVG — arrowhead helper', () => {
  it('computes an explicit triangle for an L segment', () => {
    expect(
      buildArrowHeadPolygon('M 0 0 L 10 0', { length: 4, halfWidth: 2, fill: '#123456' }),
    ).toBe('<polygon points="10,0 6,2 6,-2" fill="#123456"/>');
    expect(buildArrowHeadPolygon('M 0 0 L 10 0')).toBe(
      `<polygon points="10,0 1,4 1,-4" fill="${PDF_COLORS.borderInk}"/>`,
    );
  });

  it('uses the quadratic control point as the incoming direction for a Q segment', () => {
    expect(
      buildArrowHeadPolygon('M 0 20 Q 10 0 20 0', {
        length: 9,
        halfWidth: 4,
        fill: '#abcdef',
      }),
    ).toBe('<polygon points="20,0 11,4 11,-4" fill="#abcdef"/>');
  });

  it('builds a valid triangle for every canonical map path', () => {
    const allPaths = [
      ...INVALID_JUMP_EXAMPLES.map((jump) => jump.d),
      ...LEARN_MAP_EDGES.map((edge) => edge.d),
    ];
    for (const d of allPaths) {
      const polygon = buildArrowHeadPolygon(d);
      expect(polygon).toMatch(/^<polygon points="[^"]+" fill="#1B3256"\/>$/);
      expect(polygon.match(/-?\d+(?:\.\d+)?,-?\d+(?:\.\d+)?/g)).toHaveLength(3);
    }
  });

  it('throws on unsupported commands, malformed coordinates, and missing terminal segments', () => {
    expect(() => buildArrowHeadPolygon('M 0 0 C 10 10 20 20 30 30')).toThrow(
      /Unsupported arrowhead path command/,
    );
    expect(() => buildArrowHeadPolygon('M 0 0 A 5 5 0 0 1 10 10')).toThrow(
      /Unsupported arrowhead path command/,
    );
    expect(() => buildArrowHeadPolygon('L 0 0')).toThrow(/Unsupported arrowhead path/);
    expect(() => buildArrowHeadPolygon('')).toThrow(/Unsupported arrowhead path/);
    expect(() => buildArrowHeadPolygon('M 0 0')).toThrow(/terminal L or Q/);
    expect(() => buildArrowHeadPolygon('M 0 0 L')).toThrow(/Malformed/);
    expect(() => buildArrowHeadPolygon('M 0 0 L 0 0')).toThrow(/zero length/);
    expect(() => buildArrowHeadPolygon(null)).toThrow(/must be a string/);
  });
});

describe('pdfLearnMap SVG — enlarged legend', () => {
  it('renders valid/blocked samples, spawn origin, and five state code chips in order', () => {
    expect(legendSvg).toContain('width="980"');
    expect(legendSvg).toContain('height="44"');
    expect(legendSvg).toContain('viewBox="0 0 980 44"');
    const texts = extractTexts(legendSvg);
    expect(texts.map((entry) => entry.text)).toEqual(
      expect.arrayContaining([
        'Valid transition',
        'Blocked jump',
        'Spawn: create → New',
        'S0',
        'S1',
        'S2',
        'S3',
        'S4',
      ]),
    );
    const chipTexts = texts.filter((entry) => /^S\d$/.test(entry.text));
    expect(chipTexts.map((entry) => entry.text)).toEqual(
      ALL_STATES.map((state) => getStateVisual(state).code),
    );
    for (const entry of texts) {
      expect([PDF_FONTS.sans, PDF_FONTS.mono]).toContain(entry.attrs['font-family']);
      expect(entry.attrs['font-size']).toBe(/^S\d$/.test(entry.text) ? '15' : '20');
    }
    const lines = extractTags(legendSvg, 'line');
    expect(lines).toHaveLength(2);
    expect(lines[0].attrs).toMatchObject({
      x1: '14',
      y1: '22',
      x2: '62',
      y2: '22',
      stroke: PDF_COLORS.borderInk,
      'stroke-width': '2.5',
    });
    expect(lines[0].attrs['stroke-dasharray']).toBeUndefined();
    expect(lines[1].attrs).toMatchObject({
      x1: '290',
      y1: '22',
      x2: '338',
      y2: '22',
      stroke: PDF_COLORS.feedbackErrorBorder,
      'stroke-width': '2.5',
      'stroke-dasharray': '7 6',
    });
    const circle = extractTags(legendSvg, 'circle');
    expect(circle).toHaveLength(1);
    expect(circle[0].attrs).toMatchObject({
      cx: '570',
      cy: '22',
      r: '8',
      fill: PDF_COLORS.surfaceCard,
      stroke: PDF_COLORS.borderInk,
      'stroke-width': '2',
    });
    expect(extractTags(legendSvg, 'polygon')).toHaveLength(2);
    expect(legendSvg).not.toContain('<marker');
    expect(legendSvg).not.toContain('<defs');
    expect(legendSvg).not.toContain('font-family=""');
  });

  it('styles each state chip with its palette colors and keeps state order', () => {
    const texts = extractTexts(legendSvg);
    ALL_STATES.forEach((state, index) => {
      const visual = getStateVisual(state);
      const x = 796 + index * 36;
      expect(legendSvg).toContain(
        `<rect x="${x}" y="10" width="30" height="24" rx="2" fill="${visual.bg}" stroke="${visual.border}" stroke-width="1"/>`,
      );
      const codeText = texts.find((entry) => entry.text === visual.code);
      expect(codeText, state).toBeDefined();
      expect(codeText.attrs).toMatchObject({
        x: String(x + 15),
        y: '27',
        'text-anchor': 'middle',
        'font-family': PDF_FONTS.mono,
        'font-size': '15',
        'font-weight': '700',
        fill: visual.ink,
      });
    });
  });
});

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
    for (const key of ['stack', 'columns', 'content']) {
      if (Array.isArray(node[key])) collectStrings(node[key], out);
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
      if (value && typeof value === 'object') collectObjects(value, predicate, out);
    }
  }
  return out;
}

function findById(doc, id) {
  return (
    collectObjects(
      doc.content,
      (node) => node.id === id && !node.table,
    )[0] ?? null
  );
}

const doc = buildLearnMapPdf();

describe('pdfLearnMap document — single landscape page setup', () => {
  it('uses A4 landscape at the root with shared margins, metadata, header, and footer', () => {
    expect(doc.pageSize).toBe('A4');
    expect(doc.pageOrientation).toBe('landscape');
    expect(doc.pageMargins).toEqual([36, 52, 36, 46]);
    expect(doc.info.title).toContain('Learn Map — Process Lifecycle Blueprint');
    expect(doc.defaultStyle.font).toBe('IBMPlexSans');
    expect(typeof doc.header).toBe('function');
    expect(typeof doc.footer).toBe('function');
    const header = doc.header(1, 1, { width: 841.89 });
    const footer = doc.footer(1, 1, { width: 841.89 });
    const headerTexts = collectStrings(header);
    expect(headerTexts).toContain('M2 · Learn Map');
    expect(headerTexts).toContain('Group G3 · Team Cache');
    expect(header.stack[1].canvas[0].x2).toBeCloseTo(841.89 - 72, 5);
    expect(collectStrings(footer)).toContain('Page 1 of 1');
    expect(collectStrings(footer)).toContain(
      'Operating System (CSIT-502) · Prof. Shruti Lashkari',
    );
    expect(footer.stack[0].canvas[0].x2).toBeCloseTo(841.89 - 72, 5);
  });

  it('renders compact header, then the balanced diagram/meanings row, then blocked jumps on one page', () => {
    expect(doc.content).toHaveLength(3);
    expect(
      collectObjects(doc.content, (node) => node.pageBreak !== undefined),
    ).toHaveLength(0);

    const headerTexts = collectStrings(doc.content[0]);
    expect(headerTexts).toContain('M2 · LEARN MAP');
    expect(headerTexts).toContain('Learn Map — Process Lifecycle Blueprint');
    expect(headerTexts).toContain(
      'Static revision map · 5 states · 7 valid transitions · 2 blocked jumps',
    );
    expect(doc.content[0].stack.at(-1).canvas[0].x2).toBeCloseTo(769.89, 5);
    expect(doc.content[0].margin).toEqual([0, 0, 0, 8]);
  });

  it('sizes the diagram (500pt) and legend to the left column and keeps the right column beside them', () => {
    const row = doc.content[1];
    expect(row.columns).toHaveLength(2);
    expect(row.columnGap).toBe(14);
    expect(row.margin).toEqual([0, 0, 0, 10]);
    const [leftColumn, rightColumn] = row.columns;
    expect(leftColumn.width).toBe(500);
    expect(rightColumn.width).toBeCloseTo(255.89, 5);

    const svgNodes = collectObjects(row, (node) => typeof node.svg === 'string');
    expect(svgNodes).toHaveLength(2);
    expect(leftColumn.stack[0]).toBe(svgNodes[0]);
    expect(leftColumn.stack[1]).toBe(svgNodes[1]);
    expect(svgNodes[0]).toMatchObject({
      svg: buildLearnMapSvg(),
      alignment: 'left',
      font: 'IBMPlexSans',
    });
    expect(svgNodes[0].fit[0]).toBe(500);
    expect(svgNodes[0].fit[1]).toBeCloseTo((500 * 520) / 980 + 0.5, 6);
    expect(svgNodes[1]).toMatchObject({
      svg: buildLearnMapLegendSvg(),
      alignment: 'left',
      font: 'IBMPlexSans',
      margin: [0, 6, 0, 0],
    });
    expect(svgNodes[1].fit[0]).toBe(500);
    expect(svgNodes[1].fit[1]).toBeCloseTo((500 * 44) / 980 + 0.5, 6);

    expect(rightColumn.stack.map((node) => node.id)).toEqual([
      'learn-state-guide',
      'learn-transitions',
    ]);
  });

  it('ignores any argument, is deterministic, and leaves no appendix or interactive copy', () => {
    const again = buildLearnMapPdf({ selectedState: 'Running', zoom: 2 });
    expect(JSON.stringify(again.content)).toBe(JSON.stringify(doc.content));
    expect(JSON.stringify(buildLearnMapPdf().content)).toBe(
      JSON.stringify(doc.content),
    );
    const allTexts = collectStrings(doc.content).join('\n');
    for (const pattern of [
      /reset view/i,
      /zoom in/i,
      /zoom out/i,
      /fit view/i,
      /replay/i,
      /play animation/i,
      /event glossary/i,
      /appendix/i,
      /\bnull\b/,
      /\bundefined\b/,
    ]) {
      expect(allTexts, String(pattern)).not.toMatch(pattern);
    }
    expect(collectObjects(doc.content, (node) => node.image !== undefined)).toHaveLength(0);
  });
});

describe('pdfLearnMap document — State Meanings and Valid Transitions column', () => {
  const guide = findById(doc, 'learn-state-guide');
  const transitions = findById(doc, 'learn-transitions');

  it('renders the State Meanings heading and concise meanings for all five states in order', () => {
    expect(guide).not.toBeNull();
    expect(guide.stack[0].stack[0].text).toBe('State Meanings');
    const panelNode = guide.stack[1];
    expect(panelNode).not.toBeNull();
    const items = panelNode.table.body[0][0].stack;
    expect(items).toHaveLength(5);
    items.forEach((item, index) => {
      const state = ALL_STATES[index];
      const visual = getStateVisual(state);
      const spans = item.text;
      expect(spans[0].text).toBe(`${visual.code} · ${state}`);
      expect(spans[0].font).toBe(PDF_FONTS.mono);
      expect(spans[0].color).toBe(visual.ink);
      expect(spans[0].fontSize).toBe(7.2);
      expect(spans[1].text).toBe(`  ${STATE_GUIDE[state].meaning}`);
      expect(spans[1].fontSize).toBe(7.6);
      expect(spans[1].color).toBe(PDF_COLORS.inkPrimary);
    });
    const guideText = collectStrings(guide).join('\n');
    ALL_STATES.forEach((state) => {
      expect(guideText).toContain(STATE_GUIDE[state].meaning);
    });
    expect(guideText).not.toMatch(/\bnull\b|\bundefined\b/);
  });

  it('renders all 7 valid transitions in data order with labels, events, and from → to targets', () => {
    expect(transitions).not.toBeNull();
    expect(transitions.stack[0].stack[0].text).toBe('Valid Transitions (7)');
    const items = transitions.stack.slice(1);
    expect(items).toHaveLength(7);
    expect(items.map((item) => item.text[0].text)).toEqual([
      'Create',
      'Admit',
      'Dispatch',
      'Timeout',
      'I/O Request',
      'I/O Complete',
      'Exit',
    ]);
    LEARN_MAP_EDGES.forEach((edge, index) => {
      const spans = items[index].text;
      expect(spans[0].text).toBe(edge.label);
      expect(spans[0].bold).toBe(true);
      expect(spans[1].text).toBe(' · ');
      expect(spans[2].text).toBe(edge.event);
      expect(spans[2].font).toBe(PDF_FONTS.mono);
      expect(spans[2].bold).toBe(true);
      expect(spans[3].text).toBe(`  ${edge.from ?? 'Spawn'} → ${edge.to}`);
      expect(spans[3].font).toBe(PDF_FONTS.mono);
    });
    const allText = collectStrings(transitions).join('\n');
    expect(allText).toContain('Spawn → New');
    expect(allText).not.toMatch(/\bnull\b|\bundefined\b/);
  });
});

describe('pdfLearnMap document — Blocked Jumps row', () => {
  const blocked = findById(doc, 'learn-blocked');

  it('renders the Blocked Jumps heading and both blocked-jump cards side by side', () => {
    expect(blocked).not.toBeNull();
    const heading = collectStrings(blocked.stack[0]).join(' ');
    expect(heading).toContain('Blocked Jumps (2)');
    expect(heading).toContain(
      'Red dashed arrows · illegal attempts are rejected with the valid next events.',
    );
    const cardsRow = blocked.stack[1];
    expect(cardsRow.columns).toHaveLength(2);
    expect(cardsRow.columnGap).toBe(10);
    expect(cardsRow.columns.map((column) => column.width)).toEqual(['*', '*']);

    cardsRow.columns.forEach((card, index) => {
      const jump = INVALID_JUMP_EXAMPLES[index];
      expect(card.table.body[0][0].fillColor).toBe(PDF_COLORS.feedbackErrorBg);
      expect(card.layout.vLineWidth(0)).toBe(3);
      expect(card.layout.vLineColor(0)).toBe(PDF_COLORS.feedbackErrorBorder);

      const texts = collectStrings(card);
      expect(texts).toContain(`Attempted: ${jump.from} + ${jump.event} → ${jump.to}`);
      expect(texts).toContain(jump.simpleReason);

      const titleNode = collectObjects(
        card,
        (node) => Array.isArray(node.text) && node.text.some((span) => span.text === '✕'),
      )[0];
      expect(titleNode, jump.title).toBeDefined();
      expect(titleNode.text.map((span) => span.text).join('')).toBe(jump.title);
      expect(titleNode.text[0].fontSize).toBe(8.4);
      expect(titleNode.text[0].bold).toBe(true);
      expect(titleNode.text[0].color).toBe(PDF_COLORS.feedbackErrorInk);
      for (const span of titleNode.text) {
        if (span.text.includes('✕')) {
          expect(span.font).toBe(PDF_FONTS.mono);
        } else {
          expect(span.font).not.toBe(PDF_FONTS.mono);
        }
      }
    });

    const allText = collectStrings(blocked).join('\n');
    expect(allText).toContain('Attempted: New + dispatch → Running');
    expect(allText).toContain(
      'Attempted: Waiting/Blocked + dispatch → Running',
    );
    expect(allText).not.toContain('Engine rule:');
    expect(allText).not.toContain('INVALID JUMP EXAMPLE');
    expect(allText).not.toMatch(/\bnull\b|\bundefined\b/);
    expect(INVALID_JUMP_EXAMPLES[0].transition.to).toBe('New');
    expect(INVALID_JUMP_EXAMPLES[1].transition.to).toBe('Waiting/Blocked');
  });
});
