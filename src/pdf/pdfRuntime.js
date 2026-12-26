/**
 * Browser-only pdfmake runtime.
 * Statically imports pdfmake and the four local TTF assets; loaded lazily via
 * `src/pdf/index.js` only when the user requests a PDF export.
 */
import pdfMake from 'pdfmake/build/pdfmake';
import plexRegularUrl from '../assets/fonts/IBMPlexSans-Regular.ttf?url';
import plexBoldUrl from '../assets/fonts/IBMPlexSans-Bold.ttf?url';
import monoRegularUrl from '../assets/fonts/JetBrainsMono-Regular.ttf?url';
import monoBoldUrl from '../assets/fonts/JetBrainsMono-Bold.ttf?url';
import { PDF_CREATE_OPTIONS, PDF_FONTS } from './pdfTheme.js';
import { applyPdfWordBreaks } from './pdfLayout.js';

function toFontFile(url) {
  return {
    url: new URL(url, window.location.href).href,
    cache: true,
  };
}

function configurePdfMake() {
  const plexRegular = toFontFile(plexRegularUrl);
  const plexBold = toFontFile(plexBoldUrl);
  const monoRegular = toFontFile(monoRegularUrl);
  const monoBold = toFontFile(monoBoldUrl);

  pdfMake.setFonts({
    [PDF_FONTS.sans]: {
      normal: plexRegular,
      bold: plexBold,
      italics: plexRegular,
      bolditalics: plexBold,
    },
    [PDF_FONTS.mono]: {
      normal: monoRegular,
      bold: monoBold,
      italics: monoRegular,
      bolditalics: monoBold,
    },
  });

  pdfMake.setUrlAccessPolicy((url) => {
    try {
      return new URL(url, window.location.href).origin === window.location.origin;
    } catch {
      return false;
    }
  });
}

configurePdfMake();

export async function generatePdfBlob(docDefinition) {
  // pdfmake mutates the options object (e.g. progressCallback), so pass a copy
  // rather than the frozen shared constant. Mark only overlong unbroken tokens
  // for character wrapping so they cannot run off the page edge.
  const prepared = applyPdfWordBreaks(docDefinition);
  return pdfMake
    .createPdf(prepared, { ...PDF_CREATE_OPTIONS })
    .getBlob();
}
