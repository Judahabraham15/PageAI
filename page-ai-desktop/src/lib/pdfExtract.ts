import * as pdfjsLib from "pdfjs-dist";
// Vite's `?url` import gives us a real asset URL for the worker file rather
// than trying to bundle it inline - this runs fully offline once built, no
// CDN fetch involved (pdfjs-dist ships the worker locally).
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_PAGES = 15; // enough for a study guide's worth of source text without a huge parse

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Extracts plain text from a PDF's raw bytes (base64-encoded), up to
 *  MAX_PAGES pages. Runs entirely in the renderer - no upload, no network. */
export async function extractPdfText(base64: string): Promise<string> {
  const bytes = base64ToUint8Array(base64);
  const doc = await pdfjsLib.getDocument({ data: bytes }).promise;

  const pageCount = Math.min(doc.numPages, MAX_PAGES);
  const pageTexts: string[] = [];

  for (let i = 1; i <= pageCount; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ");
    pageTexts.push(text);
  }

  return pageTexts.join("\n\n").replace(/\s+/g, " ").trim();
}
