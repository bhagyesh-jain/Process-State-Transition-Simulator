/**
 * Shared pdfmake document factories and helpers.
 * Pure JS: no React/DOM imports and no pdfmake runtime import.
 */
import { ALL_STATES } from '../engine/processStateMachine.js';
import { LIFECYCLE_STRIP, PDF_META, PDF_MODES } from './pdfMeta.js';
import {
  PDF_COLORS,
  PDF_FONTS,
  PDF_MARGINS,
  PDF_PAGE,
  PDF_STYLES,
  PDF_TABLE_LAYOUT,
  PDF_TYPE,
  getStateVisual,
} from './pdfTheme.js';

export function normalizePdfText(value) {
  if (value === null || value === undefined) return '';
  let text = typeof value === 'string' ? value : String(value);
  text = text.replace(/\r\n?/g, '\n');
  text = Array.from(text)
    .filter((char) => {
      const code = char.codePointAt(0);
      return code === 9 || code === 10 || (code >= 32 && code !== 127);
    })
    .join('');
  text = text.replace(/[\u{10000}-\u{10FFFF}]/gu, '\uFFFD');
  text = text.replace(/[\uD800-\uDFFF]/g, '\uFFFD');
  return text;
}

export function richText(value, baseStyle = {}) {
  const text = normalizePdfText(value);
  const hasBaseStyle = baseStyle && Object.keys(baseStyle).length > 0;
  if (!text.includes('✕')) {
    return hasBaseStyle ? { text, ...baseStyle } : text;
  }
  const parts = text.split('✕');
  const spans = [];
  parts.forEach((part, index) => {
    if (part) spans.push({ text: part, ...baseStyle });
    if (index < parts.length - 1) {
      spans.push({ text: '✕', ...baseStyle, font: PDF_FONTS.mono });
    }
  });
  return spans;
}

const LONG_TOKEN_LIMIT = 64;

function breakLongTokens(value) {
  if (typeof value !== 'string') return value;
  const parts = value.split(/(\s+)/);
  if (!parts.some((part) => part.length > LONG_TOKEN_LIMIT && !/^\s+$/.test(part))) {
    return value;
  }
  const spans = [];
  let text = '';
  for (const part of parts) {
    if (part.length > LONG_TOKEN_LIMIT && !/^\s+$/.test(part)) {
      if (text) {
        spans.push(text);
        text = '';
      }
      spans.push({ text: part, wordBreak: 'break-all' });
    } else {
      text += part;
    }
  }
  if (text) spans.push(text);
  return spans;
}

function transformPdfNode(node) {
  if (Array.isArray(node)) return node.map(transformPdfNode);
  if (!node || typeof node !== 'object') return node;
  const transformed = {};
  for (const [key, value] of Object.entries(node)) {
    if (key === 'text') {
      transformed[key] = Array.isArray(value)
        ? value.map((item) =>
            typeof item === 'string' ? breakLongTokens(item) : transformPdfNode(item),
          )
        : breakLongTokens(value);
    } else {
      transformed[key] = transformPdfNode(value);
    }
  }
  return transformed;
}

export function applyPdfWordBreaks(docDefinition) {
  return transformPdfNode(docDefinition);
}

export function richTextNode(value, baseStyle = {}) {
  const result = richText(value, baseStyle);
  return Array.isArray(result) ? { text: result } : result;
}

export function truncatePdfText(value, maxLength = 240) {
  const text = normalizePdfText(value);
  if (!Number.isFinite(maxLength) || maxLength <= 0 || text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

export function compactModeHeader(mode, subtitle = null, { width = 523.28 } = {}) {
  const modeMeta = PDF_MODES[mode];
  if (!modeMeta) {
    throw new Error(`Unknown PDF mode: ${mode}`);
  }
  const stack = [
    {
      text: `${modeMeta.code} · ${modeMeta.label.toUpperCase()}`,
      font: PDF_FONTS.mono,
      fontSize: 8,
      bold: true,
      color: PDF_COLORS.inkSecondary,
      characterSpacing: 0.6,
    },
    {
      text: modeMeta.modeTitle,
      fontSize: 17.5,
      bold: true,
      color: PDF_COLORS.inkPrimary,
      margin: [0, 1, 0, 0],
    },
  ];
  if (subtitle) {
    stack.push({
      text: normalizePdfText(subtitle),
      fontSize: 9,
      color: PDF_COLORS.inkSecondary,
      margin: [0, 2.5, 0, 0],
      lineHeight: 1.2,
    });
  }
  stack.push({
    canvas: [
      {
        type: 'line',
        x1: 0,
        y1: 0,
        x2: width,
        y2: 0,
        lineWidth: 0.75,
        lineColor: PDF_COLORS.borderSubtle,
      },
    ],
    margin: [0, 4, 0, 0],
  });
  return { stack, margin: [0, 0, 0, 8] };
}

export function compactSectionHeading(text, subtitle = null, { width = 523.28, id = undefined } = {}) {
  const stack = [
    {
      text: normalizePdfText(text),
      fontSize: 12,
      bold: true,
      color: PDF_COLORS.inkPrimary,
    },
  ];
  if (subtitle) {
    stack.push({
      text: normalizePdfText(subtitle),
      fontSize: 8.3,
      color: PDF_COLORS.inkSecondary,
      margin: [0, 1, 0, 0],
      lineHeight: 1.18,
    });
  }
  stack.push({
    canvas: [
      {
        type: 'line',
        x1: 0,
        y1: 0,
        x2: width,
        y2: 0,
        lineWidth: 0.75,
        lineColor: PDF_COLORS.borderSubtle,
      },
    ],
    margin: [0, 2, 0, 4],
  });
  return { id, stack, margin: [0, 0, 0, 6] };
}

export function formatTick(tick) {
  return `t=${String(tick ?? 0).padStart(2, '0')}`;
}

export function formatEventList(events, emptyText = 'None') {
  return Array.isArray(events) && events.length ? events.join(', ') : emptyText;
}

function cellContent(content, { header = false } = {}) {
  if (content === null || content === undefined) {
    return { text: '' };
  }
  if (typeof content === 'string' || typeof content === 'number') {
    return header
      ? {
          text: normalizePdfText(content),
          bold: true,
          fontSize: PDF_TYPE.table,
          color: PDF_COLORS.inkPrimary,
          fillColor: PDF_COLORS.surfaceStep,
        }
      : {
          text: normalizePdfText(content),
          fontSize: PDF_TYPE.table,
          color: PDF_COLORS.inkPrimary,
        };
  }
  if (Array.isArray(content)) {
    return { stack: content };
  }
  if (header) {
    return {
      ...content,
      bold: content.bold ?? true,
      fontSize: content.fontSize ?? PDF_TYPE.table,
      color: content.color ?? PDF_COLORS.inkPrimary,
      fillColor: content.fillColor ?? PDF_COLORS.surfaceStep,
    };
  }
  return content;
}

export function chip(
  text,
  {
    bg = PDF_COLORS.surfaceStep,
    border = PDF_COLORS.borderSubtle,
    color = PDF_COLORS.inkPrimary,
    font = PDF_FONTS.sans,
    bold = true,
    size = PDF_TYPE.chip,
  } = {},
) {
  return {
    table: {
      widths: ['auto'],
      body: [
        [
          {
            text: normalizePdfText(text),
            font,
            bold,
            fontSize: size,
            color,
            fillColor: bg,
          },
        ],
      ],
    },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: () => 0.75,
      hLineColor: () => border,
      vLineColor: () => border,
      paddingLeft: () => 4,
      paddingRight: () => 4,
      paddingTop: () => 1.5,
      paddingBottom: () => 1.5,
    },
  };
}

export function stateChip(state, { showCode = true, showShortTag = false } = {}) {
  const visual = getStateVisual(state);
  if (!visual) {
    return chip('None');
  }
  const parts = [];
  if (showCode) parts.push(visual.code);
  if (showShortTag) parts.push(visual.shortTag);
  parts.push(visual.state);
  return chip(parts.join(' · '), {
    bg: visual.bg,
    border: visual.border,
    color: visual.ink,
    font: PDF_FONTS.mono,
    size: PDF_TYPE.label,
  });
}

export function panel(
  content,
  {
    fill = PDF_COLORS.surfaceCard,
    border = PDF_COLORS.borderSubtle,
    accent = null,
    padding = 8,
  } = {},
) {
  const cell =
    typeof content === 'string' || typeof content === 'number'
      ? { text: normalizePdfText(content), fontSize: PDF_TYPE.small, color: PDF_COLORS.inkPrimary }
      : Array.isArray(content)
        ? { stack: content }
        : content;
  return {
    table: {
      widths: ['*'],
      body: [[{ ...cell, fillColor: fill }]],
    },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: (i) => (i === 0 && accent ? 3 : 0.75),
      hLineColor: () => border,
      vLineColor: (i) => (i === 0 && accent ? accent : border),
      paddingLeft: () => padding,
      paddingRight: () => padding,
      paddingTop: () => padding,
      paddingBottom: () => padding,
    },
  };
}

export function makeTable({
  widths,
  header = null,
  rows = [],
  headerRows = 1,
  keepWithHeaderRows = 1,
  dontBreakRows = true,
}) {
  const body = [];
  if (Array.isArray(header) && header.length > 0) {
    body.push(header.map((cell) => cellContent(cell, { header: true })));
  }
  for (const row of rows) {
    body.push(row.map((cell) => cellContent(cell)));
  }
  const hasHeader = Array.isArray(header) && header.length > 0;
  return {
    table: {
      widths,
      headerRows: hasHeader ? headerRows : 0,
      keepWithHeaderRows: hasHeader ? keepWithHeaderRows : 0,
      dontBreakRows,
      body,
    },
    layout: PDF_TABLE_LAYOUT,
  };
}

export function sectionHeading(id, text, subtitle = null) {
  const kicker = String(id ?? '')
    .replace(/[-_]+/g, ' ')
    .trim()
    .toUpperCase();
  const stack = [];
  if (kicker) {
    stack.push({
      text: kicker,
      font: PDF_FONTS.mono,
      fontSize: PDF_TYPE.label,
      bold: true,
      color: PDF_COLORS.inkSecondary,
      characterSpacing: 0.4,
    });
  }
  stack.push({
    text: normalizePdfText(text),
    fontSize: PDF_TYPE.heading,
    bold: true,
    color: PDF_COLORS.inkPrimary,
    margin: [0, 1, 0, 0],
  });
  if (subtitle) {
    stack.push({
      text: normalizePdfText(subtitle),
      fontSize: PDF_TYPE.small,
      color: PDF_COLORS.inkSecondary,
      margin: [0, 2, 0, 0],
      lineHeight: 1.2,
    });
  }
  stack.push({
    canvas: [
      {
        type: 'line',
        x1: 0,
        y1: 0,
        x2: 523,
        y2: 0,
        lineWidth: 0.75,
        lineColor: PDF_COLORS.borderSubtle,
      },
    ],
    margin: [0, 4, 0, 6],
  });
  return { id, stack, margin: [0, 0, 0, 8] };
}

export function coverBlock(mode, { kicker = null } = {}) {
  const modeMeta = PDF_MODES[mode];
  if (!modeMeta) {
    throw new Error(`Unknown PDF mode: ${mode}`);
  }
  const stack = [];
  if (kicker) {
    stack.push({
      text: normalizePdfText(kicker),
      font: PDF_FONTS.mono,
      fontSize: PDF_TYPE.label,
      bold: true,
      color: PDF_COLORS.inkSecondary,
      characterSpacing: 0.6,
      margin: [0, 0, 0, 2],
    });
  }
  stack.push({
    text: modeMeta.modeTitle,
    fontSize: PDF_TYPE.coverTitle,
    bold: true,
    color: PDF_COLORS.inkPrimary,
    margin: [0, 0, 0, 3],
  });
  stack.push({
    text: modeMeta.description,
    fontSize: 9.5,
    color: PDF_COLORS.inkSecondary,
    lineHeight: 1.25,
    margin: [0, 0, 0, 4],
  });
  stack.push({
    text: `Team: ${PDF_META.team.join(' · ')} · Faculty: ${PDF_META.faculty}`,
    fontSize: 8,
    color: PDF_COLORS.inkSecondary,
  });
  return { stack, margin: [0, 0, 0, 10] };
}

export function lifecycleLegend({ counts = null } = {}) {
  const body = [
    ALL_STATES.map((state) => {
      const visual = getStateVisual(state);
      const strip = LIFECYCLE_STRIP.find((entry) => entry.state === state);
      const stripText = strip?.event ? `—${strip.event}→` : 'None (final state)';
      const countText =
        counts && Number.isFinite(counts[state]) ? ` (${counts[state]})` : '';
      const cell = {
        fillColor: visual.bg,
        stack: [
          {
            text: `${visual.code} · ${visual.shortTag}${countText}`,
            font: PDF_FONTS.mono,
            fontSize: 9,
            bold: true,
            color: visual.ink,
          },
          {
            text: state,
            fontSize: 11,
            bold: true,
            color: PDF_COLORS.inkPrimary,
            margin: [0, 1, 0, 0],
          },
          {
            text: visual.subtitle,
            fontSize: 8.4,
            color: PDF_COLORS.inkSecondary,
            margin: [0, 1.5, 0, 0],
          },
          {
            text: stripText,
            font: PDF_FONTS.mono,
            fontSize: 8,
            color: visual.ink,
            margin: [0, 2.5, 0, 0],
          },
        ],
      };
      return cell;
    }),
  ];
  return {
    unbreakable: true,
    table: {
      widths: ['*', '*', '*', '*', '*'],
      dontBreakRows: true,
      body,
    },
    layout: {
      hLineWidth: () => 0.75,
      vLineWidth: () => 0.75,
      hLineColor: () => PDF_COLORS.borderSubtle,
      vLineColor: () => PDF_COLORS.borderSubtle,
      paddingLeft: () => 5,
      paddingRight: () => 5,
      paddingTop: () => 6,
      paddingBottom: () => 6,
    },
  };
}

export function makeRunningHeader(mode, pageSize = { width: 595.28 }) {
  const modeMeta = PDF_MODES[mode];
  if (!modeMeta) {
    throw new Error(`Unknown PDF mode: ${mode}`);
  }
  const contentWidth = pageSize.width - 72;
  return {
    margin: [36, 14, 36, 0],
    stack: [
      {
        columns: [
          {
            width: '*',
            stack: [
              {
                text: PDF_META.courseKicker,
                font: PDF_FONTS.mono,
                fontSize: 7,
                bold: true,
                color: PDF_COLORS.inkSecondary,
                characterSpacing: 0.3,
              },
              {
                text: PDF_META.title,
                fontSize: 9.5,
                bold: true,
                color: PDF_COLORS.inkPrimary,
                margin: [0, 1, 0, 0],
              },
            ],
          },
          {
            width: 'auto',
            stack: [
              {
                text: `${modeMeta.code} · ${modeMeta.label}`,
                font: PDF_FONTS.mono,
                fontSize: 8.5,
                bold: true,
                color: PDF_COLORS.inkPrimary,
                alignment: 'right',
              },
              {
                text: PDF_META.group,
                font: PDF_FONTS.mono,
                fontSize: 7.5,
                color: PDF_COLORS.inkSecondary,
                alignment: 'right',
                margin: [0, 1, 0, 0],
              },
            ],
          },
        ],
      },
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: contentWidth,
            y2: 0,
            lineWidth: 0.75,
            lineColor: PDF_COLORS.borderSubtle,
          },
        ],
        margin: [0, 4, 0, 0],
      },
    ],
  };
}

export function makeRunningFooter(mode, currentPage, pageCount, pageSize = { width: 595.28 }) {
  if (!PDF_MODES[mode]) {
    throw new Error(`Unknown PDF mode: ${mode}`);
  }
  const contentWidth = pageSize.width - 72;
  return {
    margin: [36, 0, 36, 14],
    stack: [
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: contentWidth,
            y2: 0,
            lineWidth: 0.75,
            lineColor: PDF_COLORS.borderSubtle,
          },
        ],
        margin: [0, 0, 0, 3],
      },
      {
        columns: [
          {
            width: '*',
            stack: [
              {
                text: PDF_META.projectTitle,
                fontSize: 7.5,
                bold: true,
                color: PDF_COLORS.inkSecondary,
              },
              {
                text: PDF_META.footerLine,
                fontSize: 7,
                color: PDF_COLORS.inkSecondary,
                margin: [0, 1, 0, 0],
              },
            ],
          },
          {
            width: 'auto',
            stack: [
              {
                text: PDF_META.group,
                font: PDF_FONTS.mono,
                fontSize: 7.5,
                bold: true,
                color: PDF_COLORS.inkPrimary,
                alignment: 'right',
              },
              {
                text: `Page ${currentPage} of ${pageCount}`,
                font: PDF_FONTS.mono,
                fontSize: 7.5,
                bold: true,
                color: PDF_COLORS.inkPrimary,
                alignment: 'right',
                margin: [0, 1, 0, 0],
              },
            ],
          },
        ],
      },
    ],
  };
}

export function createDocDefinition({
  mode,
  title,
  subject,
  keywords,
  content,
  pageOrientation = 'portrait',
}) {
  const modeMeta = PDF_MODES[mode];
  if (!modeMeta) {
    throw new Error(`Unknown PDF mode: ${mode}`);
  }
  return {
    pageSize: PDF_PAGE.size,
    pageOrientation,
    pageMargins: [...PDF_MARGINS],
    language: 'en-US',
    info: {
      title: title ?? `${PDF_META.title} — ${modeMeta.modeTitle}`,
      author: PDF_META.group,
      subject: subject ?? modeMeta.subject,
      keywords: keywords ?? modeMeta.keywords,
      creator: PDF_META.title,
    },
    defaultStyle: {
      font: PDF_FONTS.sans,
      fontSize: PDF_TYPE.body,
      color: PDF_COLORS.inkPrimary,
    },
    styles: { ...PDF_STYLES },
    header: (_currentPage, _pageCount, pageSize) =>
      makeRunningHeader(mode, pageSize),
    footer: (currentPage, pageCount, pageSize) =>
      makeRunningFooter(mode, currentPage, pageCount, pageSize),
    content,
  };
}
