import type { PageViewport } from "pdfjs-dist";
import type { PlacementField } from "@/lib/pdf/placement";
import { cn } from "@/lib/utils";

/**
 * Converts a PDF-point box (measured from the page's bottom-left corner) into
 * on-screen pixels for the given page viewport. Handles page rotation and offsets.
 */
export function fieldToScreenRect(field: Pick<PlacementField, "x" | "y" | "width" | "height">, viewport: PageViewport) {
  const [ox, oy] = viewport.viewBox;
  const x = field.x + ox;
  const y = field.y + oy;
  const [x1, y1] = viewport.convertToViewportPoint(x, y);
  const [x2, y2] = viewport.convertToViewportPoint(x + field.width, y + field.height);
  return {
    left: Math.min(x1, x2),
    top: Math.min(y1, y2),
    width: Math.abs(x2 - x1),
    height: Math.abs(y2 - y1),
  };
}

/** Converts an on-screen pixel position on a page into PDF points from the page's bottom-left corner. */
export function screenToPdfPoint(px: number, py: number, viewport: PageViewport) {
  const [x, y] = viewport.convertToPdfPoint(px, py);
  const [ox, oy] = viewport.viewBox;
  return { x: x - ox, y: y - oy };
}

/** Outlines where each template field will be stamped on this page. */
export function PlacementGuides({
  fields,
  pageNumber,
  viewport,
  tone = "accent",
}: {
  fields: PlacementField[];
  pageNumber: number;
  viewport: PageViewport;
  tone?: "accent" | "brand";
}) {
  return (
    <>
      {fields
        .filter((f) => f.page === pageNumber)
        .map((f) => (
          <div
            key={f.id}
            className={cn(
              "pointer-events-none absolute rounded-sm border-2 border-dashed",
              tone === "accent" ? "border-accent-500 bg-accent-500/10" : "border-brand-600 bg-brand-500/10",
            )}
            style={fieldToScreenRect(f, viewport)}
            aria-hidden="true"
          >
            <span
              className={cn(
                "absolute -top-5 left-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-medium text-white",
                tone === "accent" ? "bg-accent-600" : "bg-brand-700",
              )}
            >
              {f.label}
            </span>
          </div>
        ))}
    </>
  );
}
