/**
 * Generates the TEST PDF used during development:
 *   public/documents/sample-test-document.pdf
 *
 * It is not a real undertaking. Placement boxes are drawn from
 * lib/pdf/templates/sample-test-document.json so they always match the template.
 *
 * Run with:  npm run generate:sample-pdf
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

const root = new URL("../", import.meta.url);
const template = JSON.parse(await readFile(new URL("lib/pdf/templates/sample-test-document.json", root), "utf8"));
const outDir = new URL("public/documents/", root);
const outFile = new URL("sample-test-document.pdf", outDir);

const A4 = [595.28, 841.89];
const M = 72; // page margin in points (1 inch)
const BRAND = rgb(0.275, 0.157, 0.498);
const INK = rgb(0.09, 0.08, 0.16);
const MUTED = rgb(0.42, 0.42, 0.47);
const WARN = rgb(0.72, 0.16, 0.16);
const TOTAL_PAGES = 3;

const doc = await PDFDocument.create();
doc.setTitle(`${template.title}`);
doc.setSubject("Development test document. Not a real undertaking.");
doc.setAuthor("Grooveli Sign (test generator)");
doc.setProducer("Grooveli Sign");
doc.setCreator("scripts/generate-sample-pdf.mjs");

const font = await doc.embedFont(StandardFonts.Helvetica);
const bold = await doc.embedFont(StandardFonts.HelveticaBold);

function frame(page, n) {
  const [w, h] = A4;
  // Test banner
  page.drawRectangle({ x: 0, y: h - 30, width: w, height: 30, color: rgb(1, 0.93, 0.93) });
  page.drawText("TEST DOCUMENT - NOT A REAL UNDERTAKING - FOR DEVELOPMENT ONLY", {
    x: M, y: h - 20, size: 9, font: bold, color: WARN,
  });
  // Footer
  page.drawLine({ start: { x: M, y: 50 }, end: { x: w - M, y: 50 }, thickness: 0.5, color: rgb(0.85, 0.85, 0.88) });
  page.drawText("Grooveli Sign - generated test document", { x: M, y: 36, size: 8, font, color: MUTED });
  const label = `Page ${n} of ${TOTAL_PAGES}`;
  page.drawText(label, { x: w - M - font.widthOfTextAtSize(label, 8), y: 36, size: 8, font, color: MUTED });
}

function paragraph(page, text, y, { size = 10.5, f = font, color = INK, width = A4[0] - 2 * M } = {}) {
  const lineHeight = size * 1.5;
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (f.widthOfTextAtSize(next, size) > width) {
      page.drawText(line, { x: M, y, size, font: f, color });
      y -= lineHeight;
      line = word;
    } else {
      line = next;
    }
  }
  if (line) {
    page.drawText(line, { x: M, y, size, font: f, color });
    y -= lineHeight;
  }
  return y - 6;
}

function placementBox(page, field) {
  page.drawRectangle({
    x: field.x, y: field.y, width: field.width, height: field.height,
    borderColor: BRAND, borderWidth: 0.8, borderDashArray: [4, 3], color: rgb(0.965, 0.957, 0.996),
  });
  page.drawText(`${field.label} (test area)`, { x: field.x + 4, y: field.y - 11, size: 7.5, font, color: MUTED });
}

const filler =
  "This sentence is placeholder text. It exists only so the viewer, page navigation, zoom and PDF completion can be tested. It does not describe any real obligation, person or organisation policy.";

// Page 1
const p1 = doc.addPage(A4);
frame(p1, 1);
p1.drawText("Sample Undertaking", { x: M, y: 760, size: 22, font: bold, color: BRAND });
p1.drawText("Test document for Grooveli Sign development", { x: M, y: 738, size: 11, font, color: MUTED });
let y = 690;
for (let i = 1; i <= 3; i++) {
  y = paragraph(p1, `${i}. Placeholder clause`, y, { f: bold, size: 11, width: 330 });
  y = paragraph(p1, filler, y, { width: 330 });
}
y = paragraph(p1, "4. Placeholder clause", y, { f: bold, size: 11 });
y = paragraph(p1, `${filler} ${filler}`, y);
y = paragraph(p1, "5. Placeholder clause", y, { f: bold, size: 11 });
paragraph(p1, `${filler} ${filler}`, y);

// Page 2
const p2 = doc.addPage(A4);
frame(p2, 2);
y = 770;
for (let i = 6; i <= 8; i++) {
  y = paragraph(p2, `${i}. Placeholder clause`, y, { f: bold, size: 11 });
  y = paragraph(p2, `${filler} ${filler}`, y);
}
p2.drawText("Signature block (test)", { x: M, y: 340, size: 12, font: bold, color: BRAND });

// Page 3
const p3 = doc.addPage(A4);
frame(p3, 3);
p3.drawText("Annex (test page)", { x: M, y: 770, size: 16, font: bold, color: BRAND });
y = paragraph(p3, "This page has no placement areas. It is here to test multi-page navigation and scrolling.", 740);
paragraph(p3, `${filler} ${filler} ${filler}`, y);

// Placement boxes, drawn from the template so they always match
const pages = doc.getPages();
for (const field of template.fields) placementBox(pages[field.page - 1], field);

await mkdir(outDir, { recursive: true });
await writeFile(outFile, await doc.save());
console.log(`Wrote ${outFile.pathname} (${TOTAL_PAGES} pages, ${template.fields.length} placement areas)`);
