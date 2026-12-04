import type { DocumentTemplate } from "@/lib/pdf/placement";
import sampleTestDocument from "./sample-test-document.json";

/**
 * Template for the generated TEST document (public/documents/sample-test-document.pdf).
 * The test PDF is drawn from these same coordinates by
 * scripts/generate-sample-pdf.mjs, so its boxes always line up.
 *
 * The real Candidate Undertaking template will be added here once the actual
 * PDF is available and measured with the placement tool (/tools/pdf-placement).
 */
export const sampleTestTemplate = sampleTestDocument as DocumentTemplate;
