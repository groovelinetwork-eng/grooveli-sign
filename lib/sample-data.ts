/**
 * SAMPLE DATA ONLY.
 * Placeholder content for designing the interface. These are not real
 * people or records. They will be replaced by the database later.
 */

export type CandidateStatus = "signed" | "viewed" | "pending" | "expired";

export interface SampleCandidate {
  id: string;
  name: string;
  email: string;
  role: string;
  document: string;
  sentLabel: string;
  status: CandidateStatus;
}

export interface SampleActivity {
  id: string;
  candidateName: string;
  action: string;
  timeLabel: string;
  status: CandidateStatus;
}

export const sampleCandidates: SampleCandidate[] = [
  { id: "c01", name: "Sample Candidate 01", email: "candidate01@example.com", role: "Role placeholder A", document: "Candidate Undertaking", sentLabel: "Sample date", status: "signed" },
  { id: "c02", name: "Sample Candidate 02", email: "candidate02@example.com", role: "Role placeholder B", document: "Candidate Undertaking", sentLabel: "Sample date", status: "viewed" },
  { id: "c03", name: "Sample Candidate 03", email: "candidate03@example.com", role: "Role placeholder C", document: "Confidentiality Undertaking", sentLabel: "Sample date", status: "pending" },
  { id: "c04", name: "Sample Candidate 04", email: "candidate04@example.com", role: "Role placeholder A", document: "Candidate Undertaking", sentLabel: "Sample date", status: "signed" },
  { id: "c05", name: "Sample Candidate 05", email: "candidate05@example.com", role: "Role placeholder D", document: "Code of Conduct Acknowledgement", sentLabel: "Sample date", status: "expired" },
  { id: "c06", name: "Sample Candidate 06", email: "candidate06@example.com", role: "Role placeholder B", document: "Candidate Undertaking", sentLabel: "Sample date", status: "pending" },
  { id: "c07", name: "Sample Candidate 07", email: "candidate07@example.com", role: "Role placeholder C", document: "Confidentiality Undertaking", sentLabel: "Sample date", status: "signed" },
  { id: "c08", name: "Sample Candidate 08", email: "candidate08@example.com", role: "Role placeholder D", document: "Candidate Undertaking", sentLabel: "Sample date", status: "viewed" },
];

export const sampleActivity: SampleActivity[] = [
  { id: "a1", candidateName: "Sample Candidate 07", action: "signed the Confidentiality Undertaking", timeLabel: "Sample time", status: "signed" },
  { id: "a2", candidateName: "Sample Candidate 08", action: "opened the Candidate Undertaking", timeLabel: "Sample time", status: "viewed" },
  { id: "a3", candidateName: "Sample Candidate 06", action: "was sent the Candidate Undertaking", timeLabel: "Sample time", status: "pending" },
  { id: "a4", candidateName: "Sample Candidate 04", action: "signed the Candidate Undertaking", timeLabel: "Sample time", status: "signed" },
  { id: "a5", candidateName: "Sample Candidate 05", action: "signing link expired", timeLabel: "Sample time", status: "expired" },
];

/** Overview numbers calculated from the sample list so they always agree with the table. */
export function getSampleStats(candidates: SampleCandidate[] = sampleCandidates) {
  const total = candidates.length;
  const completed = candidates.filter((c) => c.status === "signed").length;
  const pending = candidates.filter((c) => c.status === "pending" || c.status === "viewed").length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, pending, completed, completionRate };
}

/** Placeholder document shown on the candidate signing demo. */
export const sampleDocument = {
  title: "Sample Undertaking (Test Document)",
  issuer: "Grooveli Network",
  reference: "GS-DEMO-0001",
  pages: "3",
  dueLabel: "Sample due date",
  summary:
    "Please read the document carefully. You'll then upload a passport photograph, add your signature and confirm your consent. This is a generated test document, not a real undertaking.",
};
