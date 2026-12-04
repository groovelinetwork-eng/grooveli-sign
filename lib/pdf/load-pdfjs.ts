/**
 * Loads PDF.js on demand, in the browser only.
 * PDF.js parses documents in a background worker so the page stays responsive.
 *
 * One long-lived worker is shared by every document and passed in explicitly.
 * That way closing one document never shuts down the worker another document
 * (or the next one) is using.
 */
type PdfJs = typeof import("pdfjs-dist");
type PdfWorker = InstanceType<PdfJs["PDFWorker"]>;

let loaded: Promise<{ pdfjs: PdfJs; worker: PdfWorker }> | null = null;

export function loadPdfJs() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("PDF.js can only be loaded in the browser."));
  }
  loaded ??= import("pdfjs-dist").then((pdfjs) => {
    const port = new Worker(new URL("./pdf.worker.ts", import.meta.url), { type: "module" });
    return { pdfjs, worker: pdfjs.PDFWorker.create({ port }) };
  });
  return loaded;
}
