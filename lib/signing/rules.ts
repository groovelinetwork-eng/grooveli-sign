/**
 * Rules shared by the browser and the server for candidate submissions.
 * The server re-checks everything; browser checks are only for quick feedback.
 */

export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB (also enforced by the storage bucket)
export const MAX_PDF_PAGES = 300;
export const MAX_PHOTO_BYTES = 1.5 * 1024 * 1024;
export const MAX_SIGNATURE_BYTES = 1024 * 1024;
export const NAME_MIN = 2;
export const NAME_MAX = 120;

/**
 * The exact consent wording shown to candidates. It is stored with every
 * submission, so change CONSENT_VERSION whenever the wording changes.
 */
export const CONSENT_VERSION = "2026-12-v1";
export const CONSENT_TEXT =
  "I have read and understood this document. I agree that my electronic signature and photograph may be used to confirm my acceptance of it.";

export function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
