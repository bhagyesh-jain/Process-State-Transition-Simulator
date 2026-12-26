/**
 * Mode 2 — Learn Map PDF content and vector diagram builders.
 * Pure JS: no React, DOM, or pdfmake runtime imports. Static guide data only.
 * The exported sheet is exactly one A4 landscape page: the lifecycle blueprint
 * diagram plus concise state meanings, 7 valid transitions, and 2 blocked jumps.
 */
import {
  INVALID_JUMP_EXAMPLES,
  LEARN_MAP_EDGES,
  LEARN_MAP_NODES,
  STATE_GUIDE,
} from '../data/lifecycleGuideData.js';
import { ALL_STATES } from '../engine/processStateMachine.js';
import {
  compactModeHeader,
  compactSectionHeading,
  createDocDefinition,
  normalizePdfText,
  panel,
  richTextNode,
} from './pdfLayout.js';
import { PDF_COLORS, PDF_FONTS, getStateVisual } from './pdfTheme.js';

const LANDSCAPE_WIDTH = 769.89;

export function escapeXml(value) {
  return normalizePdfText(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatNumber(value) {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

/**
 * Builds an explicit triangular arrowhead at the end of a canonical M/L/Q
 * path. Throws on any unsupported path command so geometry changes fail loudly.
 */
export function buildArrowHeadPolygon(
  d,
  { length = 9, halfWidth = 4, fill = PDF_COLORS.borderInk } = {},
) {
  if (typeof d !== 'string') {
    throw new Error('Arrowhead path must be a string');
  }
  const tokens = d.match(/[A-Za-z]|-?\d+(?:\.\d+)?/g) ?? [];
  if (tokens.length === 0 || tokens[0] !== 'M') {
    throw new Error(`Unsupported arrowhead path: ${d}`);
  }
  let index = 1;
  const points = [];
  const readNumber = (label) => {
    const token = tokens[index];
    if (token === undefined || /[A-Za-z]/.test(token)) {
      throw new Error(`Malformed ${label} coordinate in arrowhead path: ${d}`);
    }
    index += 1;
    const number = Number(token);
    if (!Number.isFinite(number)) {
      throw new Error(`Invalid ${label} coordinate in arrowhead path: ${d}`);
    }
    return number;
  };
  const readPoint = (label) => {
    const x = readNumber(label);
    const y = readNumber(label);
    return { x, y };
  };

  points.push(readPoint('move'));
  let lastCommand = null;
  let lastControl = null;
  while (index < tokens.length) {
    const command = tokens[index];
    if (command !== 'M' && command !== 'L' && command !== 'Q') {
      throw new Error(`Unsupported arrowhead path command "${command}" in: ${d}`);
    }
    index += 1;
    if (command === 'Q') {
      const control = readPoint('quadratic control');
      const end = readPoint('quadratic end');
      points.push(end);
      lastControl = control;
      lastCommand = 'Q';
    } else {
      const end = readPoint(command === 'M' ? 'move' : 'line end');
      points.push(end);
      lastControl = null;
      lastCommand = command;
    }
  }

  if (lastCommand !== 'L' && lastCommand !== 'Q') {
    throw new Error(`Arrowhead path needs a terminal L or Q segment: ${d}`);
  }
  const tip = points[points.length - 1];
  const previous =
    lastCommand === 'Q' && lastControl
      ? lastControl
      : points[points.length - 2];
  const dx = tip.x - previous.x;
  const dy = tip.y - previous.y;
  const magnitude = Math.hypot(dx, dy);
  if (magnitude === 0) {
    throw new Error(`Arrowhead path has zero length direction: ${d}`);
  }
  const ux = dx / magnitude;
  const uy = dy / magnitude;
  const baseX = tip.x - ux * length;
  const baseY = tip.y - uy * length;
  const perpX = -uy * halfWidth;
  const perpY = ux * halfWidth;
  const left = { x: baseX + perpX, y: baseY + perpY };
  const right = { x: baseX - perpX, y: baseY - perpY };
  const pointString = [tip, left, right]
    .map((point) => `${formatNumber(point.x)},${formatNumber(point.y)}`)
    .join(' ');
  return `<polygon points="${pointString}" fill="${fill}"/>`;
}

function svgText({
  x,
  y,
  text,
  fontFamily,
  fontSize,
  fontWeight = null,
  fill,
  anchor = null,
}) {
  const attrs = [
    `x="${formatNumber(x)}"`,
    `y="${formatNumber(y)}"`,
    anchor ? `text-anchor="${anchor}"` : null,
    `font-family="${fontFamily}"`,
    `font-size="${fontSize}"`,
    fontWeight ? `font-weight="${fontWeight}"` : null,
    `fill="${fill}"`,
  ].filter(Boolean);
  return `<text ${attrs.join(' ')}>${escapeXml(text)}</text>`;
}

export function buildLearnMapSvg() {
  const lines = [];
  const ttf = PDF_FONTS.sans;
  const mono = PDF_FONTS.mono;
  lines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="980" height="520" viewBox="0 0 980 520" font-family="${ttf}">`,
  );
  lines.push(`  <rect x="0" y="0" width="980" height="520" fill="${PDF_COLORS.surfacePanelAlt}"/>`);
  lines.push(
    `  <rect x="1" y="1" width="978" height="518" fill="none" stroke="${PDF_COLORS.borderSubtle}" stroke-width="1"/>`,
  );

  // Spawn origin (circle + label).
  lines.push(`  <g id="learn-map-spawn">`);
  lines.push(
    `    <circle cx="30" cy="208" r="8" fill="${PDF_COLORS.surfaceCard}" stroke="${PDF_COLORS.borderInk}" stroke-width="2"/>`,
  );
  lines.push(
    `    ${svgText({
      x: 30,
      y: 238,
      text: 'SPAWN',
      fontFamily: mono,
      fontSize: 17,
      fontWeight: 700,
      fill: PDF_COLORS.inkSecondary,
      anchor: 'middle',
    })}`,
  );
  lines.push(`  </g>`);

  // Blocked jumps in canonical data order.
  for (const jump of INVALID_JUMP_EXAMPLES) {
    lines.push(`  <g data-invalid="${escapeXml(jump.id)}">`);
    lines.push(
      `    <path d="${escapeXml(jump.d)}" fill="none" stroke="${PDF_COLORS.feedbackErrorBorder}" stroke-width="2" stroke-dasharray="6 6"/>`,
    );
    lines.push(
      `    ${buildArrowHeadPolygon(jump.d, {
        length: 9,
        halfWidth: 4,
        fill: PDF_COLORS.feedbackErrorBorder,
      })}`,
    );
    lines.push(
      `    <g transform="translate(${formatNumber(jump.crossX)},${formatNumber(jump.crossY)})">`,
    );
    lines.push(
      `      <rect x="-50" y="-16" width="100" height="30" rx="2" fill="${PDF_COLORS.surfaceCard}" stroke="${PDF_COLORS.feedbackErrorBorder}" stroke-width="1.5"/>`,
    );
    lines.push(
      `      ${svgText({
        x: 0,
        y: 5,
        text: '✕ BLOCKED',
        fontFamily: mono,
        fontSize: 15,
        fontWeight: 700,
        fill: PDF_COLORS.feedbackErrorInk,
        anchor: 'middle',
      })}`,
    );
    lines.push(`    </g>`);
    lines.push(`  </g>`);
  }

  // Valid transitions in canonical data order.
  for (const edge of LEARN_MAP_EDGES) {
    lines.push(`  <g data-edge="${escapeXml(edge.id)}">`);
    lines.push(
      `    <path d="${escapeXml(edge.d)}" fill="none" stroke="${PDF_COLORS.borderInk}" stroke-width="2"/>`,
    );
    lines.push(
      `    ${buildArrowHeadPolygon(edge.d, {
        length: 9,
        halfWidth: 4,
        fill: PDF_COLORS.borderInk,
      })}`,
    );
    lines.push(
      `    <g transform="translate(${formatNumber(edge.labelX)},${formatNumber(edge.labelY)})">`,
    );
    lines.push(
      `      <rect x="-62" y="-15" width="124" height="30" rx="2" fill="${PDF_COLORS.surfaceCard}" stroke="${PDF_COLORS.borderSubtle}" stroke-width="1"/>`,
    );
    lines.push(
      `      ${svgText({
        x: 0,
        y: 5,
        text: edge.label,
        fontFamily: mono,
        fontSize: 15,
        fontWeight: 700,
        fill: PDF_COLORS.inkPrimary,
        anchor: 'middle',
      })}`,
    );
    lines.push(`    </g>`);
    lines.push(`  </g>`);
  }

  // Five state nodes in canonical data order.
  for (const node of LEARN_MAP_NODES) {
    const visual = getStateVisual(node.state);
    if (!visual) {
      throw new Error(`Unknown Learn Map state: ${node.state}`);
    }
    lines.push(`  <g data-state="${escapeXml(node.state)}">`);
    lines.push(
      `    <rect x="${node.x + 2}" y="${node.y + 2}" width="${node.w}" height="${node.h}" rx="4" fill="${PDF_COLORS.shadowStep}"/>`,
    );
    lines.push(
      `    <rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="4" fill="${PDF_COLORS.surfaceCard}" stroke="${visual.border}" stroke-width="1.5"/>`,
    );
    lines.push(
      `    <rect x="${node.x}" y="${node.y}" width="6" height="${node.h}" rx="2" fill="${visual.border}"/>`,
    );
    lines.push(
      `    ${svgText({
        x: node.x + 15,
        y: node.y + 22,
        text: `${node.code} · ${visual.shortTag}`,
        fontFamily: mono,
        fontSize: 16,
        fontWeight: 700,
        fill: visual.ink,
      })}`,
    );
    lines.push(
      `    ${svgText({
        x: node.x + 15,
        y: node.y + 47,
        text: node.state,
        fontFamily: ttf,
        fontSize: 22,
        fontWeight: 700,
        fill: PDF_COLORS.inkPrimary,
      })}`,
    );
    lines.push(
      `    ${svgText({
        x: node.x + 15,
        y: node.y + 70,
        text: node.analogyShort,
        fontFamily: mono,
        fontSize: 15,
        fontWeight: 500,
        fill: PDF_COLORS.inkSecondary,
      })}`,
    );
    lines.push(`  </g>`);
  }

  lines.push('</svg>');
  return lines.join('\n');
}

export function buildLearnMapLegendSvg() {
  const ttf = PDF_FONTS.sans;
  const mono = PDF_FONTS.mono;
  const lines = [];
  lines.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="980" height="44" viewBox="0 0 980 44" font-family="${ttf}">`,
  );
  lines.push(
    `  <rect x="0" y="0" width="980" height="44" fill="${PDF_COLORS.surfacePanelAlt}" stroke="${PDF_COLORS.borderSubtle}" stroke-width="1"/>`,
  );

  // Valid transition sample.
  lines.push(`  <g id="legend-valid">`);
  lines.push(
    `    <line x1="14" y1="22" x2="62" y2="22" stroke="${PDF_COLORS.borderInk}" stroke-width="2.5"/>`,
  );
  lines.push(
    `    ${buildArrowHeadPolygon('M 14 22 L 68 22', {
      length: 9,
      halfWidth: 4,
      fill: PDF_COLORS.borderInk,
    })}`,
  );
  lines.push(
    `    ${svgText({
      x: 80,
      y: 29,
      text: 'Valid transition',
      fontFamily: ttf,
      fontSize: 20,
      fill: PDF_COLORS.inkPrimary,
    })}`,
  );
  lines.push(`  </g>`);

  // Blocked jump sample.
  lines.push(`  <g id="legend-blocked">`);
  lines.push(
    `    <line x1="290" y1="22" x2="338" y2="22" stroke="${PDF_COLORS.feedbackErrorBorder}" stroke-width="2.5" stroke-dasharray="7 6"/>`,
  );
  lines.push(
    `    ${buildArrowHeadPolygon('M 290 22 L 344 22', {
      length: 9,
      halfWidth: 4,
      fill: PDF_COLORS.feedbackErrorBorder,
    })}`,
  );
  lines.push(
    `    ${svgText({
      x: 356,
      y: 29,
      text: 'Blocked jump',
      fontFamily: ttf,
      fontSize: 20,
      fill: PDF_COLORS.inkPrimary,
    })}`,
  );
  lines.push(`  </g>`);

  // Spawn origin.
  lines.push(`  <g id="legend-spawn">`);
  lines.push(
    `    <circle cx="570" cy="22" r="8" fill="${PDF_COLORS.surfaceCard}" stroke="${PDF_COLORS.borderInk}" stroke-width="2"/>`,
  );
  lines.push(
    `    ${svgText({
      x: 586,
      y: 29,
      text: 'Spawn: create → New',
      fontFamily: ttf,
      fontSize: 20,
      fill: PDF_COLORS.inkPrimary,
    })}`,
  );
  lines.push(`  </g>`);

  // Five state code keys.
  ALL_STATES.forEach((state, index) => {
    const visual = getStateVisual(state);
    const x = 796 + index * 36;
    lines.push(`  <g data-state="${escapeXml(state)}">`);
    lines.push(
      `    <rect x="${x}" y="10" width="30" height="24" rx="2" fill="${visual.bg}" stroke="${visual.border}" stroke-width="1"/>`,
    );
    lines.push(
      `    ${svgText({
        x: x + 15,
        y: 27,
        text: visual.code,
        fontFamily: mono,
        fontSize: 15,
        fontWeight: 700,
        fill: visual.ink,
        anchor: 'middle',
      })}`,
    );
    lines.push(`  </g>`);
  });

  lines.push('</svg>');
  return lines.join('\n');
}

function stateMeaningItem(state, isLast) {
  const visual = getStateVisual(state);
  const guide = STATE_GUIDE[state];
  return {
    text: [
      {
        text: `${visual.code} · ${state}`,
        font: PDF_FONTS.mono,
        fontSize: 7.2,
        bold: true,
        color: visual.ink,
      },
      {
        text: `  ${normalizePdfText(guide.meaning)}`,
        fontSize: 7.6,
        color: PDF_COLORS.inkPrimary,
      },
    ],
    lineHeight: 1.16,
    margin: [0, 0, 0, isLast ? 0 : 3],
  };
}

function buildStateMeaningsPanel() {
  return panel(
    ALL_STATES.map((state, index) =>
      stateMeaningItem(state, index === ALL_STATES.length - 1),
    ),
    {
      fill: PDF_COLORS.surfacePanelAlt,
      border: PDF_COLORS.borderSubtle,
      padding: 6,
    },
  );
}

function transitionItem(edge, isLast) {
  return {
    text: [
      {
        text: normalizePdfText(edge.label),
        fontSize: 7.8,
        bold: true,
        color: PDF_COLORS.inkPrimary,
      },
      {
        text: ' · ',
        fontSize: 7.8,
        color: PDF_COLORS.inkSecondary,
      },
      {
        text: normalizePdfText(edge.event),
        font: PDF_FONTS.mono,
        fontSize: 7.2,
        bold: true,
        color: PDF_COLORS.inkPrimary,
      },
      {
        text: `  ${normalizePdfText(edge.from ?? 'Spawn')} → ${normalizePdfText(edge.to)}`,
        font: PDF_FONTS.mono,
        fontSize: 7.2,
        color: PDF_COLORS.inkSecondary,
      },
    ],
    lineHeight: 1.18,
    margin: [0, 0, 0, isLast ? 0 : 3],
  };
}

function buildBlockedCard(jump) {
  const titleNode = richTextNode(jump.title, {
    fontSize: 8.4,
    bold: true,
    color: PDF_COLORS.feedbackErrorInk,
  });
  return panel(
    [
      { ...titleNode, margin: [0, 0, 0, 2] },
      {
        text: normalizePdfText(
          `Attempted: ${jump.from} + ${jump.event} → ${jump.to}`,
        ),
        font: PDF_FONTS.mono,
        fontSize: 7.3,
        bold: true,
        color: PDF_COLORS.inkPrimary,
        lineHeight: 1.2,
        margin: [0, 0, 0, 2],
      },
      {
        text: normalizePdfText(jump.simpleReason),
        fontSize: 7.6,
        color: PDF_COLORS.inkPrimary,
        lineHeight: 1.2,
      },
    ],
    {
      fill: PDF_COLORS.feedbackErrorBg,
      border: PDF_COLORS.feedbackErrorBorder,
      accent: PDF_COLORS.feedbackErrorBorder,
      padding: 6,
    },
  );
}

export function buildLearnMapPdf() {
  const columnGap = 14;
  const leftWidth = 500;
  const rightWidth = LANDSCAPE_WIDTH - leftWidth - columnGap;
  const diagramHeight = (leftWidth * 520) / 980;
  const legendHeight = (leftWidth * 44) / 980;

  const diagramColumn = {
    width: leftWidth,
    stack: [
      {
        svg: buildLearnMapSvg(),
        fit: [leftWidth, diagramHeight + 0.5],
        alignment: 'left',
        font: PDF_FONTS.sans,
      },
      {
        svg: buildLearnMapLegendSvg(),
        fit: [leftWidth, legendHeight + 0.5],
        alignment: 'left',
        font: PDF_FONTS.sans,
        margin: [0, 6, 0, 0],
      },
    ],
  };

  const notesColumn = {
    width: rightWidth,
    stack: [
      {
        id: 'learn-state-guide',
        stack: [
          compactSectionHeading('State Meanings', null, { width: rightWidth }),
          buildStateMeaningsPanel(),
        ],
        margin: [0, 0, 0, 8],
      },
      {
        id: 'learn-transitions',
        stack: [
          compactSectionHeading('Valid Transitions (7)', null, {
            width: rightWidth,
          }),
          ...LEARN_MAP_EDGES.map((edge, index) =>
            transitionItem(edge, index === LEARN_MAP_EDGES.length - 1),
          ),
        ],
      },
    ],
  };

  const content = [
    compactModeHeader(
      'learn',
      'Static revision map · 5 states · 7 valid transitions · 2 blocked jumps',
      { width: LANDSCAPE_WIDTH },
    ),
    {
      columns: [diagramColumn, notesColumn],
      columnGap,
      margin: [0, 0, 0, 10],
    },
    {
      id: 'learn-blocked',
      stack: [
        compactSectionHeading(
          'Blocked Jumps (2)',
          'Red dashed arrows · illegal attempts are rejected with the valid next events.',
          { width: LANDSCAPE_WIDTH },
        ),
        {
          columns: INVALID_JUMP_EXAMPLES.map((jump) => ({
            width: '*',
            ...buildBlockedCard(jump),
          })),
          columnGap: 10,
        },
      ],
    },
  ];

  return createDocDefinition({
    mode: 'learn',
    pageOrientation: 'landscape',
    content,
  });
}
