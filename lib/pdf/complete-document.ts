import { PDFDocument, StandardFonts, degrees, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { FIELD_SOURCE_LABELS, fitInside, validatePlacement, type DocumentTemplate, type FieldSource, type PlacementField } from "@/lib/pdf/placement";

export interface CompletionInputs {
  /** Passport photograph as JPEG or PNG bytes. */
  photo?: { bytes: Uint8Array; type: "image/jpeg" | "image/png" } | null;
  /** Signature as PNG bytes (transparent background). */
  signaturePng?: Uint8Array | null;
  fullName?: string;
  signedDate?: string;
}

export interface CompletionOptions {
  /** Stamp every page as a test copy. Always on for sample documents. */
  testStamp?: boolean;
}

const INK = rgb(0.09, 0.07, 0.2);

/**
 * Produces a completed copy of a PDF by stamping candidate inputs into the
 * template's placement boxes. Runs entirely in the browser; nothing is uploaded.
 */
export async function completeDocument(
  originalPdf: Uint8Array | ArrayBuffer,
  template: DocumentTemplate,
  inputs: CompletionInputs,
  options: CompletionOptions = {},
): Promise<Uint8Array> {
  const pdf = await PDFDocument.load(originalPdf);
  const pages = pdf.getPages();

  const problems = validatePlacement(
    template.fields,
    pages.map((p) => p.getMediaBox()).map((b) => ({ width: b.width, height: b.height })),
  );
  if (problems.length) throw new Error(`The placement template doesn't fit this PDF:\n${problems.join("\n")}`);

  const missing = template.fields.filter((f) => !hasInput(f.source, inputs)).map((f) => FIELD_SOURCE_LABELS[f.source]);
  if (missing.length) throw new Error(`Missing: ${[...new Set(missing)].join(", ")}.`);

  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const imageCache = new Map<FieldSource, PDFImage>();

  for (const field of template.fields) {
    const page = pages[field.page - 1];
    const origin = page.getMediaBox(); // boxes are measured from the page's own origin
    const box = { ...field, x: field.x + origin.x, y: field.y + origin.y };

    if (field.source === "photo" || field.source === "signature") {
      let image = imageCache.get(field.source);
      if (!image) {
        image =
          field.source === "signature"
            ? await pdf.embedPng(inputs.signaturePng!)
            : inputs.photo!.type === "image/png"
              ? await pdf.embedPng(inputs.photo!.bytes)
              : await pdf.embedJpg(inputs.photo!.bytes);
        imageCache.set(field.source, image);
      }
      page.drawImage(image, fitInside(box, image.width, image.height));
    } else {
      const text = field.source === "fullName" ? inputs.fullName!.trim() : inputs.signedDate!;
      drawFittedText(page, text, box, font);
    }
  }

  if (options.testStamp || template.isSample) {
    for (const page of pages) stampAsTest(page, font);
    pdf.setTitle(`${template.title} (TEST OUTPUT)`);
    pdf.setSubject("Test output generated locally. Not a submitted or legally signed document.");
  }
  pdf.setProducer("Grooveli Sign");
  pdf.setModificationDate(new Date());

  return pdf.save();
}

function hasInput(source: FieldSource, inputs: CompletionInputs) {
  switch (source) {
    case "photo":
      return !!inputs.photo?.bytes.length;
    case "signature":
      return !!inputs.signaturePng?.length;
    case "fullName":
      return !!inputs.fullName?.trim();
    case "signedDate":
      return !!inputs.signedDate?.trim();
  }
}

/** Writes text on one line, shrinking it if needed so it fits the box. */
function drawFittedText(page: PDFPage, text: string, box: PlacementField, font: PDFFont) {
  let size = Math.min(box.height * 0.7, 14);
  while (size > 6 && font.widthOfTextAtSize(text, size) > box.width) size -= 0.5;
  const y = box.y + (box.height - font.heightAtSize(size, { descender: false })) / 2;
  page.drawText(text, { x: box.x, y, size, font, color: INK });
}

/** Marks a page as test output: a faint diagonal watermark and a footer note. */
function stampAsTest(page: PDFPage, font: PDFFont) {
  const { x, y, width, height } = page.getMediaBox();
  const mark = "TEST OUTPUT";
  const size = Math.min(width, height) / 7;
  const textWidth = font.widthOfTextAtSize(mark, size);
  const angle = Math.atan2(height, width);
  page.drawText(mark, {
    x: x + width / 2 - (Math.cos(angle) * textWidth) / 2,
    y: y + height / 2 - (Math.sin(angle) * textWidth) / 2,
    size,
    font,
    color: rgb(0.8, 0.1, 0.1),
    opacity: 0.09,
    rotate: degrees((angle * 180) / Math.PI),
  });
  const note = "TEST OUTPUT - generated locally for testing. Not submitted, stored or legally signed.";
  page.drawText(note, { x: x + 24, y: y + 14, size: 7, font, color: rgb(0.72, 0.16, 0.16) });
}
