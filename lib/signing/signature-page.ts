import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import { fitInside } from "@/lib/pdf/placement";

export interface SignaturePageDetails {
  reference: string;
  documentName: string;
  originalPages: number;
  originalSha256: string;
  candidateName: string;
  signedAt: Date;
  consentText: string;
  photo: { bytes: Uint8Array; type: "image/jpeg" | "image/png" };
  signaturePng: Uint8Array;
}

const A4: [number, number] = [595.28, 841.89];
const M = 56; // page margin
const BRAND = rgb(0.275, 0.157, 0.498);
const BRAND_DARK = rgb(0.114, 0.063, 0.251);
const INK = rgb(0.09, 0.08, 0.16);
const MUTED = rgb(0.42, 0.42, 0.47);
const LINE = rgb(0.86, 0.85, 0.9);
const PANEL = rgb(0.965, 0.957, 0.996);

/**
 * Adds one signature page to the end of an existing PDF.
 * The original pages are kept as they were uploaded.
 */
export async function appendSignaturePage(pdf: PDFDocument, d: SignaturePageDetails): Promise<void> {
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdf.embedFont(StandardFonts.Courier);
  const photo = d.photo.type === "image/png" ? await pdf.embedPng(d.photo.bytes) : await pdf.embedJpg(d.photo.bytes);
  const signature = await pdf.embedPng(d.signaturePng);

  const page = pdf.addPage(A4);
  const [W, H] = A4;
  const contentWidth = W - 2 * M;

  // Header band
  page.drawRectangle({ x: 0, y: H - 84, width: W, height: 84, color: BRAND_DARK });
  page.drawText("Grooveli Sign", { x: M, y: H - 44, size: 18, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Electronic signature page", { x: M, y: H - 63, size: 10.5, font, color: rgb(0.85, 0.82, 0.97) });
  const refLabel = safe(font, `Reference ${d.reference}`);
  page.drawText(refLabel, { x: W - M - font.widthOfTextAtSize(refLabel, 10.5), y: H - 53, size: 10.5, font, color: rgb(1, 1, 1) });

  let y = H - 120;
  y = paragraph(
    page,
    "This page was added by Grooveli Sign to record that the person named below electronically signed the document described here. The pages before this one are the document as it was uploaded.",
    M, y, contentWidth, font, 9.5, MUTED,
  );

  // Document details
  y -= 14;
  y = sectionTitle(page, "Document", y, bold);
  const london = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "short",
  }).format(d.signedAt);
  y = row(page, "Document", d.documentName, y, font, bold, contentWidth);
  y = row(page, "Original pages", String(d.originalPages), y, font, bold, contentWidth);
  y = row(page, "Signed", london, y, font, bold, contentWidth);
  y = row(page, "Signed (UTC)", d.signedAt.toISOString(), y, font, bold, contentWidth);
  // Fingerprint in a fixed-width font, split over two lines
  page.drawText("Original document fingerprint (SHA-256)", { x: M, y, size: 8.5, font, color: MUTED });
  y -= 13;
  page.drawText(d.originalSha256.slice(0, 32), { x: M, y, size: 9.5, font: mono, color: INK });
  y -= 12;
  page.drawText(d.originalSha256.slice(32), { x: M, y, size: 9.5, font: mono, color: INK });
  y -= 26;

  // Signer
  y = sectionTitle(page, "Signed by", y, bold);
  const photoBox = { x: M, y: y - 140, width: 110, height: 140 };
  page.drawRectangle({ ...photoBox, color: PANEL, borderColor: LINE, borderWidth: 0.8 });
  drawImageInBox(page, photo, photoBox);
  page.drawText("Passport photograph", { x: M, y: photoBox.y - 12, size: 7.5, font, color: MUTED });

  const textX = M + 130;
  const textWidth = contentWidth - 130;
  page.drawText("Full name", { x: textX, y: y - 10, size: 8.5, font, color: MUTED });
  const name = safe(bold, d.candidateName);
  page.drawText(name, { x: textX, y: y - 28, size: fitSize(bold, name, 15, textWidth), font: bold, color: INK });
  page.drawText("Consent given", { x: textX, y: y - 54, size: 8.5, font, color: MUTED });
  paragraph(page, `"${d.consentText}"`, textX, y - 68, textWidth, font, 9.5, INK);
  y = photoBox.y - 40;

  // Signature
  const sigBox = { x: M, y: y - 100, width: 280, height: 100 };
  page.drawRectangle({ ...sigBox, color: rgb(1, 1, 1), borderColor: LINE, borderWidth: 0.8 });
  drawImageInBox(page, signature, { x: sigBox.x + 8, y: sigBox.y + 8, width: sigBox.width - 16, height: sigBox.height - 16 });
  page.drawText("Signature", { x: M, y: sigBox.y - 12, size: 7.5, font, color: MUTED });

  // Footer
  page.drawLine({ start: { x: M, y: 74 }, end: { x: W - M, y: 74 }, thickness: 0.5, color: LINE });
  paragraph(
    page,
    "To check this record, compare the SHA-256 fingerprint of the original uploaded PDF with the value above. Grooveli Sign keeps the original file and a full record of this submission.",
    M, 60, contentWidth, font, 7.5, MUTED,
  );
  page.drawText(safe(font, `Grooveli Sign for Grooveli Network | ${d.reference}`), { x: M, y: 30, size: 7.5, font, color: BRAND });
}

/** Replaces characters the built-in PDF fonts cannot draw, so unusual names never break signing. */
export function safe(font: PDFFont, text: string): string {
  let out = "";
  for (const ch of text.normalize("NFC")) {
    try {
      font.widthOfTextAtSize(ch, 10);
      out += ch;
    } catch {
      out += "?";
    }
  }
  return out;
}

function fitSize(font: PDFFont, text: string, size: number, width: number) {
  while (size > 7 && font.widthOfTextAtSize(text, size) > width) size -= 0.5;
  return size;
}

function drawImageInBox(page: PDFPage, image: PDFImage, box: { x: number; y: number; width: number; height: number }) {
  page.drawImage(image, fitInside(box, image.width, image.height));
}

function sectionTitle(page: PDFPage, title: string, y: number, bold: PDFFont) {
  page.drawText(title.toUpperCase(), { x: M, y, size: 8.5, font: bold, color: BRAND });
  page.drawLine({ start: { x: M, y: y - 6 }, end: { x: A4[0] - M, y: y - 6 }, thickness: 0.5, color: LINE });
  return y - 24;
}

function row(page: PDFPage, label: string, value: string, y: number, font: PDFFont, bold: PDFFont, width: number) {
  page.drawText(label, { x: M, y, size: 8.5, font, color: MUTED });
  let v = safe(bold, value);
  const size = fitSize(bold, v, 10, width - 110);
  while (v.length > 4 && bold.widthOfTextAtSize(v, size) > width - 110) v = `${v.slice(0, -2)}…`.replace(/……$/, "…");
  page.drawText(v, { x: M + 110, y, size, font: bold, color: INK });
  return y - 18;
}

function paragraph(page: PDFPage, text: string, x: number, y: number, width: number, font: PDFFont, size: number, color = INK) {
  const words = safe(font, text).split(/\s+/);
  let line = "";
  const lh = size * 1.45;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > width && line) {
      page.drawText(line, { x, y, size, font, color });
      y -= lh;
      line = word;
    } else line = next;
  }
  if (line) {
    page.drawText(line, { x, y, size, font, color });
    y -= lh;
  }
  return y;
}
