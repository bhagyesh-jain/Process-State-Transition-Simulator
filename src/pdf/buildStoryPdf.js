/**
 * Mode 3 — Story Mode PDF content builder.
 * Pure JS: static STORY_STEPS data only; ignores current step/autoplay and never
 * imports the private STORY_SCRIPT or re-validates through the engine.
 * Produces exactly one A4 portrait revision sheet with all 10 steps in order.
 */
import { STORY_STEPS } from '../data/lifecycleGuideData.js';
import {
  chip,
  compactModeHeader,
  compactSectionHeading,
  createDocDefinition,
  formatEventList,
  normalizePdfText,
  panel,
  stateChip,
} from './pdfLayout.js';
import { PDF_COLORS, PDF_FONTS, getStateVisual } from './pdfTheme.js';

export function formatStepTransition(step) {
  if (step?.event === null || step?.event === undefined) {
    return 'Pre-creation — not yet a process';
  }
  if (step.prevState === null || step.prevState === undefined) {
    return `Create → ${step.state}`;
  }
  return `${step.prevState} → ${step.event} → ${step.state}`;
}

function buildStoryStepCard(step) {
  const stateVisual = step.state ? getStateVisual(step.state) : null;
  const accent = stateVisual ? stateVisual.border : PDF_COLORS.borderInk;
  const eventLabel = step.event ?? 'meet';
  const currentStateNode = step.state
    ? stateChip(step.state)
    : chip('Not Created Yet', {
        bg: PDF_COLORS.surfaceStep,
        border: PDF_COLORS.borderSubtle,
        color: PDF_COLORS.inkPrimary,
        font: PDF_FONTS.sans,
        size: 8,
      });
  const validNext = formatEventList(step.validNextEvents, 'None (Terminated)');

  return {
    unbreakable: true,
    id: `story-step-${step.stepNumber}`,
    margin: [0, 0, 0, 2],
    ...panel(
      [
        {
          columns: [
            {
              width: '*',
              text: [
                {
                  text: `${String(step.stepNumber).padStart(2, '0')} · `,
                  font: PDF_FONTS.mono,
                  fontSize: 8.2,
                  bold: true,
                  color: PDF_COLORS.inkSecondary,
                },
                {
                  text: normalizePdfText(step.title),
                  fontSize: 9.2,
                  bold: true,
                  color: PDF_COLORS.inkPrimary,
                },
              ],
              lineHeight: 1.15,
            },
            {
              width: 'auto',
              stack: [
                chip(eventLabel, {
                  bg: PDF_COLORS.surfaceStep,
                  border: PDF_COLORS.borderSubtle,
                  color: PDF_COLORS.inkPrimary,
                  font: PDF_FONTS.mono,
                  size: 7.5,
                }),
              ],
            },
            {
              width: 'auto',
              stack: [currentStateNode],
            },
          ],
          columnGap: 5,
        },
        {
          text: [
            {
              text: normalizePdfText(formatStepTransition(step)),
              font: PDF_FONTS.mono,
              fontSize: 7.3,
              bold: true,
              color: PDF_COLORS.inkSecondary,
            },
            { text: '   ' },
            {
              text: normalizePdfText(step.sentence),
              fontSize: 8.3,
              color: PDF_COLORS.inkPrimary,
            },
          ],
          lineHeight: 1.14,
          margin: [0, 1, 0, 1],
        },
        {
          text: [
            {
              text: 'Technical term: ',
              font: PDF_FONTS.mono,
              fontSize: 7,
              bold: true,
              color: PDF_COLORS.inkSecondary,
            },
            {
              text: normalizePdfText(step.technicalTerm),
              fontSize: 7.8,
              bold: true,
              color: PDF_COLORS.inkPrimary,
            },
            {
              text: '   Valid next: ',
              font: PDF_FONTS.mono,
              fontSize: 7,
              bold: true,
              color: PDF_COLORS.inkSecondary,
            },
            {
              text: validNext,
              font: PDF_FONTS.mono,
              fontSize: 7.2,
              color: PDF_COLORS.inkPrimary,
            },
          ],
          lineHeight: 1.18,
        },
      ],
      {
        fill: PDF_COLORS.surfaceCard,
        border: PDF_COLORS.borderSubtle,
        accent,
        padding: 4,
      },
    ),
  };
}

export function buildStoryPdf() {
  const content = [
    compactModeHeader(
      'story',
      'Process P1 · 10 chronological steps · pre-creation → Terminated',
    ),
    compactSectionHeading('10-Step Walkthrough'),
    ...STORY_STEPS.map(buildStoryStepCard),
  ];

  return createDocDefinition({
    mode: 'story',
    content,
  });
}
