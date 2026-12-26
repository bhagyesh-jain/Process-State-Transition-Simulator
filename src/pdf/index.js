/**
 * Pure export entry point: dispatch, deterministic filenames, and download.
 * Keeps pdfmake out of the initial bundle by importing pdfRuntime dynamically
 * only inside exportModePdf after the document definition is built.
 */
import { buildLearnMapPdf } from './buildLearnMapPdf.js';
import { buildSimulatePdf } from './buildSimulatePdf.js';
import { buildStoryPdf } from './buildStoryPdf.js';
import { PDF_FILENAMES } from './pdfMeta.js';

function unknownModeError(mode) {
  return new Error('Unknown PDF mode: ' + mode);
}

export function buildModeDocument(mode, payload) {
  switch (mode) {
    case 'simulate':
      return buildSimulatePdf(payload);
    case 'learn':
      return buildLearnMapPdf();
    case 'story':
      return buildStoryPdf();
    default:
      throw unknownModeError(mode);
  }
}

export function getPdfFileName(mode, payload) {
  switch (mode) {
    case 'simulate':
      return `${PDF_FILENAMES.simulatePrefix}${payload?.sim?.tick ?? 0}${PDF_FILENAMES.extension}`;
    case 'learn':
      return PDF_FILENAMES.learn;
    case 'story':
      return PDF_FILENAMES.story;
    default:
      throw unknownModeError(mode);
  }
}

function downloadBlob(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}

export async function exportModePdf(mode, payload) {
  const docDefinition = buildModeDocument(mode, payload);
  const filename = getPdfFileName(mode, payload);
  const { generatePdfBlob } = await import('./pdfRuntime.js');
  const blob = await generatePdfBlob(docDefinition);
  downloadBlob(blob, filename);
}
