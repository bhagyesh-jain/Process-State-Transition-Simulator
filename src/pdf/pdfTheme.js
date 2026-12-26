/**
 * Pure PDF design tokens mirrored from src/styles/tokens.css.
 * No React, DOM, or pdfmake runtime imports.
 */
import { STATE_VISUALS } from '../components/stateVisuals.js';

export const PDF_COLORS = Object.freeze({
  surfaceCanvas: '#F5F7FA',
  surfaceStep: '#EDF2F8',
  surfacePanelAlt: '#F8FAFD',
  surfaceCard: '#FFFFFF',
  gridMinor: '#E3EAF3',
  gridMajor: '#CCD7E6',

  inkPrimary: '#0F1E36',
  inkSecondary: '#33465F',
  borderInk: '#1B3256',
  borderSubtle: '#7E96B4',
  shadowStep: '#CBD6E6',
  focusRing: '#1B3256',

  stateNewBg: '#DCEBFA',
  stateNewBorder: '#235B96',
  stateNewInk: '#133457',
  stateReadyBg: '#D5F0E9',
  stateReadyBorder: '#0F766E',
  stateReadyInk: '#0B4A45',
  stateRunningBg: '#FFE8C7',
  stateRunningBorder: '#B85D08',
  stateRunningInk: '#5E2F02',
  stateWaitingBg: '#E4DEFA',
  stateWaitingBorder: '#5B4B96',
  stateWaitingInk: '#2D2357',
  stateTerminatedBg: '#FADFE2',
  stateTerminatedBorder: '#943B43',
  stateTerminatedInk: '#541F24',

  feedbackErrorBg: '#FDF2F2',
  feedbackErrorBorder: '#B42318',
  feedbackErrorInk: '#611510',
  feedbackValidBg: '#EDF7F5',
  feedbackValidBorder: '#0F766E',
  feedbackValidInk: '#0B4A45',

  cpuLive: '#B85D08',
});

export const PDF_STATE_COLORS = Object.freeze({
  New: Object.freeze({
    bg: PDF_COLORS.stateNewBg,
    border: PDF_COLORS.stateNewBorder,
    ink: PDF_COLORS.stateNewInk,
  }),
  Ready: Object.freeze({
    bg: PDF_COLORS.stateReadyBg,
    border: PDF_COLORS.stateReadyBorder,
    ink: PDF_COLORS.stateReadyInk,
  }),
  Running: Object.freeze({
    bg: PDF_COLORS.stateRunningBg,
    border: PDF_COLORS.stateRunningBorder,
    ink: PDF_COLORS.stateRunningInk,
  }),
  'Waiting/Blocked': Object.freeze({
    bg: PDF_COLORS.stateWaitingBg,
    border: PDF_COLORS.stateWaitingBorder,
    ink: PDF_COLORS.stateWaitingInk,
  }),
  Terminated: Object.freeze({
    bg: PDF_COLORS.stateTerminatedBg,
    border: PDF_COLORS.stateTerminatedBorder,
    ink: PDF_COLORS.stateTerminatedInk,
  }),
});

export const PDF_FONTS = Object.freeze({
  sans: 'IBMPlexSans',
  mono: 'JetBrainsMono',
});

export const PDF_PAGE = Object.freeze({
  size: 'A4',
  orientation: 'portrait',
});

export const PDF_MARGINS = Object.freeze([36, 52, 36, 46]);

export const PDF_CREATE_OPTIONS = Object.freeze({
  unbreakableOverflow: 'allowBreak',
});

export const PDF_TYPE = Object.freeze({
  body: 10,
  small: 8.5,
  label: 8,
  mono: 7.5,
  heading: 13,
  coverTitle: 18,
  table: 9,
  chip: 8,
});

export const PDF_STYLES = Object.freeze({
  body: {
    fontSize: PDF_TYPE.body,
    color: PDF_COLORS.inkPrimary,
  },
  small: {
    fontSize: PDF_TYPE.small,
    color: PDF_COLORS.inkSecondary,
  },
  label: {
    font: PDF_FONTS.mono,
    fontSize: PDF_TYPE.label,
    bold: true,
    color: PDF_COLORS.inkSecondary,
  },
  mono: {
    font: PDF_FONTS.mono,
    fontSize: PDF_TYPE.table,
    color: PDF_COLORS.inkPrimary,
  },
  heading: {
    fontSize: PDF_TYPE.heading,
    bold: true,
    color: PDF_COLORS.inkPrimary,
  },
});

export const PDF_TABLE_LAYOUT = Object.freeze({
  hLineWidth: () => 0.75,
  vLineWidth: () => 0.75,
  hLineColor: (i, node) => {
    const headerRows = node?.table?.headerRows ?? 0;
    return i === 0 || i === headerRows || i === node?.table?.body?.length
      ? PDF_COLORS.borderSubtle
      : PDF_COLORS.shadowStep;
  },
  vLineColor: (i, node) =>
    i === 0 || i === node?.table?.body?.[0]?.length
      ? PDF_COLORS.borderSubtle
      : PDF_COLORS.shadowStep,
  paddingLeft: () => 6,
  paddingRight: () => 6,
  paddingTop: () => 7.5,
  paddingBottom: () => 7.5,
});

/**
 * Merges presentation metadata from STATE_VISUALS with the resolved PDF hex
 * palette. Returns null for null/unknown states so callers guard safely.
 */
export function getStateVisual(state) {
  if (state === null || state === undefined) return null;
  const visual = STATE_VISUALS[state];
  const colors = PDF_STATE_COLORS[state];
  if (!visual || !colors) return null;
  return {
    state,
    code: visual.code,
    shortTag: visual.shortTag,
    subtitle: visual.subtitle,
    emptyText: visual.emptyText,
    bg: colors.bg,
    border: colors.border,
    ink: colors.ink,
  };
}
