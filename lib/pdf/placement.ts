/**
 * PDF PLACEMENT TEMPLATES
 *
 * A template says where each piece of candidate input is stamped onto a PDF.
 *
 * Units and origin follow the PDF standard:
 *   - Measured in PDF points (72 points = 1 inch; A4 is about 595 x 842).
 *   - x and y are the BOTTOM-LEFT corner of the box, measured from the
 *     bottom-left corner of the page (y goes UP, unlike screens).
 *   - page numbers start at 1.
 *
 * Images are scaled to fit inside the box without stretching.
 * Coordinates for a real document must be measured from that document using
 * the placement tool at /tools/pdf-placement. Never guess them.
 */

export type FieldSource = "photo" | "signature" | "fullName" | "signedDate";

export interface PlacementField {
  id: string;
  label: string;
  source: FieldSource;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DocumentTemplate {
  id: string;
  title: string;
  /** Where the original PDF is loaded from. */
  pdfUrl: string;
  /** True for development test documents; outputs are stamped as test copies. */
  isSample: boolean;
  fields: PlacementField[];
}

export const FIELD_SOURCE_LABELS: Record<FieldSource, string> = {
  photo: "Passport photograph",
  signature: "Signature",
  fullName: "Full name",
  signedDate: "Date signed",
};

export type PageSize = { width: number; height: number };

/**
 * Checks a template against the real page sizes of a PDF.
 * Returns a list of human-readable problems (empty when everything fits).
 */
export function validatePlacement(fields: PlacementField[], pageSizes: PageSize[]): string[] {
  const problems: string[] = [];
  for (const f of fields) {
    const size = pageSizes[f.page - 1];
    if (!Number.isInteger(f.page) || !size) {
      problems.push(`"${f.label}" is set for page ${f.page}, but the PDF has ${pageSizes.length} page(s).`);
      continue;
    }
    if (f.width <= 0 || f.height <= 0) {
      problems.push(`"${f.label}" must have a width and height greater than zero.`);
    }
    if (f.x < 0 || f.y < 0 || f.x + f.width > size.width + 0.5 || f.y + f.height > size.height + 0.5) {
      problems.push(
        `"${f.label}" falls outside page ${f.page} (page is ${Math.round(size.width)} x ${Math.round(size.height)} points).`,
      );
    }
  }
  return problems;
}

/** Largest size that fits inside a box while keeping the image's proportions, centred. */
export function fitInside(box: { x: number; y: number; width: number; height: number }, imgWidth: number, imgHeight: number) {
  const scale = Math.min(box.width / imgWidth, box.height / imgHeight);
  const width = imgWidth * scale;
  const height = imgHeight * scale;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
}

/** Rounds coordinates to one decimal place for readable config files. */
export function roundField<T extends Pick<PlacementField, "x" | "y" | "width" | "height">>(f: T): T {
  const r = (n: number) => Math.round(n * 10) / 10;
  return { ...f, x: r(f.x), y: r(f.y), width: r(f.width), height: r(f.height) };
}
