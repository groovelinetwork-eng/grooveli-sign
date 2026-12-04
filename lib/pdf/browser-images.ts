/**
 * Browser helpers that turn the candidate's photo and signature into image
 * bytes that pdf-lib can embed (pdf-lib only accepts JPEG and PNG).
 */

const MAX_PHOTO_EDGE = 1200; // pixels; plenty for print, keeps the PDF small

/** Converts any browser-readable image (JPG, PNG, WebP) to a resized JPEG. */
export async function photoToJpeg(file: Blob, maxEdge = MAX_PHOTO_EDGE): Promise<{ bytes: Uint8Array; type: "image/jpeg" }> {
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not prepare the photograph.");
    ctx.fillStyle = "#ffffff"; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
    if (!blob) throw new Error("Could not prepare the photograph.");
    return { bytes: new Uint8Array(await blob.arrayBuffer()), type: "image/jpeg" };
  } finally {
    bitmap.close();
  }
}

/** Converts a data URL (such as the signature pad's PNG) to bytes. */
export async function dataUrlToBytes(dataUrl: string): Promise<Uint8Array> {
  const response = await fetch(dataUrl);
  return new Uint8Array(await response.arrayBuffer());
}

/** Starts a download of PDF bytes without sending them anywhere. */
export function downloadPdf(bytes: Uint8Array, filename: string) {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
