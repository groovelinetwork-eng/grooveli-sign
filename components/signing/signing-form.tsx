"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertIcon, ArrowRightIcon, DocumentIcon, DownloadIcon, ShieldIcon } from "@/components/ui/icons";
import { PhotoUpload } from "@/components/signing/photo-upload";
import { SignaturePad } from "@/components/signing/signature-pad";
import { CONSENT_TEXT } from "@/lib/signing/rules";
import { cn } from "@/lib/utils";

type FieldKey = "fullName" | "photo" | "signature" | "consent";
type Errors = Partial<Record<FieldKey, string>>;

const ALL_FIELDS: FieldKey[] = ["fullName", "photo", "signature", "consent"];
// Consent is about submitting, so a test PDF can be generated without it.
const TEST_PDF_FIELDS: FieldKey[] = ["fullName", "photo", "signature"];

export type SigningValues = { fullName: string; photo: File; signature: string };

type Props = {
  /** Demo mode: where Submit goes when no onSubmit handler is given. */
  successHref?: string;
  /**
   * Real submission. Receives the checked values; throw an Error with a
   * candidate-friendly message if it fails.
   */
  onSubmit?: (values: SigningValues) => Promise<void>;
  /** Label shown on the Submit button while onSubmit is running. */
  submittingLabel?: string;
  /** Small reassurance text under the Submit button. */
  footerNote?: string;
  /** Link to the privacy notice, shown under the consent box. */
  privacyHref?: string;
  /** Builds a completed test PDF from the candidate's inputs. Throws with a readable message on failure. */
  onGenerateTestPdf?: (values: SigningValues) => Promise<void>;
  /** True when a test PDF for the current inputs is ready to download. */
  hasTestPdf?: boolean;
  onDownloadTestPdf?: () => void;
  /** Called whenever the candidate changes an input. */
  onValuesChange?: () => void;
};

const FIELD_IDS: Record<FieldKey, string> = {
  fullName: "full-name",
  photo: "passport-photo",
  signature: "signature-pad",
  consent: "consent",
};

function Step({ number, title, children, htmlFor }: { number: number; title: string; children: ReactNode; htmlFor?: string }) {
  const Heading = htmlFor ? "label" : "h3";
  return (
    <div className="border-t border-zinc-100 px-5 py-5 first:border-t-0 sm:px-6">
      <Heading htmlFor={htmlFor} className="mb-3 flex items-center gap-2.5 text-sm font-semibold text-brand-950">
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800" aria-hidden="true">
          {number}
        </span>
        {title}
      </Heading>
      {children}
    </div>
  );
}

/**
 * Candidate signing form: name, passport photograph, signature and consent.
 * Checks each step in the browser, then either calls onSubmit (real submission)
 * or, in demo mode, moves to the demo confirmation page.
 */
export function SigningForm({
  successHref,
  onSubmit,
  submittingLabel = "Submitting…",
  footerNote = "Demo version: your details stay on this device and are not sent or stored.",
  privacyHref,
  onGenerateTestPdf,
  hasTestPdf,
  onDownloadTestPdf,
  onValuesChange,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const [fullName, setFullName] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  // Which fields the last attempt (submit or test PDF) required; null before any attempt.
  const [checkedFields, setCheckedFields] = useState<FieldKey[] | null>(null);
  const [generating, setGenerating] = useState(false);
  const [testPdfMessage, setTestPdfMessage] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function validate(fields: FieldKey[], values = { fullName, photo, signature, consent }): Errors {
    const next: Errors = {};
    if (fields.includes("fullName") && values.fullName.trim().length < 2) next.fullName = "Enter your full legal name.";
    if (fields.includes("photo") && !values.photo) next.photo = "Upload a passport photograph.";
    if (fields.includes("signature") && !values.signature) next.signature = "Add your signature in the box.";
    if (fields.includes("consent") && !values.consent) next.consent = "Tick the box to confirm your consent.";
    return next;
  }

  // After the first attempt, update messages as the candidate fixes things.
  function revalidate(patch: Partial<{ fullName: string; photo: File | null; signature: string | null; consent: boolean }>) {
    if (checkedFields) setErrors(validate(checkedFields, { fullName, photo, signature, consent, ...patch }));
    setTestPdfMessage(null);
    setSubmitError(null);
    onValuesChange?.();
  }

  function check(fields: FieldKey[]): boolean {
    setCheckedFields(fields);
    const found = validate(fields);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return false;
    }
    return true;
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting || !check(ALL_FIELDS)) return;
    if (!onSubmit) {
      // Demo only: no data leaves the browser.
      if (successHref) startTransition(() => router.push(successHref));
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmit({ fullName: fullName.trim(), photo: photo!, signature: signature! });
    } catch (error) {
      console.error(error);
      setSubmitError(error instanceof Error && error.message ? error.message : "Your document couldn't be submitted. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGenerateTestPdf() {
    if (!onGenerateTestPdf || !check(TEST_PDF_FIELDS)) return;
    setGenerating(true);
    setTestPdfMessage(null);
    try {
      await onGenerateTestPdf({ fullName: fullName.trim(), photo: photo!, signature: signature! });
      setTestPdfMessage({ tone: "success", text: "Test PDF created. It's now shown in the document viewer." });
    } catch (error) {
      console.error(error);
      const detail = error instanceof Error ? error.message : "";
      setTestPdfMessage({ tone: "error", text: `The test PDF couldn't be created. ${detail}`.trim() });
    } finally {
      setGenerating(false);
    }
  }

  const errorEntries = Object.entries(errors) as [FieldKey, string][];

  return (
    <Card aria-labelledby="sign-form-title">
      <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
        <h2 id="sign-form-title" className="text-base font-semibold text-brand-950">
          Complete and sign
        </h2>
        <p className="mt-0.5 text-sm text-zinc-500">All four steps are required.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        {errorEntries.length > 0 && (
          <div
            ref={summaryRef}
            tabIndex={-1}
            role="alert"
            className="mx-5 mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 outline-none focus-visible:ring-2 focus-visible:ring-rose-400 sm:mx-6"
          >
            <p className="flex items-center gap-2 text-sm font-semibold text-rose-800">
              <AlertIcon className="size-4" />
              Please fix the following
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-rose-700">
              {errorEntries.map(([key, message]) => (
                <li key={key}>
                  <a
                    href={`#${FIELD_IDS[key]}`}
                    className="underline underline-offset-2 hover:text-rose-900"
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(FIELD_IDS[key]);
                      el?.focus();
                      el?.scrollIntoView({ block: "center", behavior: "smooth" });
                    }}
                  >
                    {message}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Step number={1} title="Your full legal name" htmlFor={FIELD_IDS.fullName}>
          <input
            id={FIELD_IDS.fullName}
            name="fullName"
            type="text"
            autoComplete="name"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              revalidate({ fullName: e.target.value });
            }}
            aria-invalid={errors.fullName ? true : undefined}
            aria-describedby={errors.fullName ? "full-name-error" : "full-name-hint"}
            placeholder="As shown on your ID"
            className={cn(
              "block h-11 w-full rounded-lg border bg-white px-3.5 text-base text-brand-950 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 sm:text-sm",
              errors.fullName ? "border-rose-400" : "border-zinc-300",
            )}
          />
          {errors.fullName ? (
            <p id="full-name-error" className="mt-2 text-sm text-rose-700">{errors.fullName}</p>
          ) : (
            <p id="full-name-hint" className="mt-2 text-xs text-zinc-500">This should match your identity document.</p>
          )}
        </Step>

        <Step number={2} title="Passport photograph">
          <PhotoUpload
            id={FIELD_IDS.photo}
            error={errors.photo}
            onChange={(file) => {
              setPhoto(file);
              revalidate({ photo: file });
            }}
          />
        </Step>

        <Step number={3} title="Your signature">
          <SignaturePad
            id={FIELD_IDS.signature}
            error={errors.signature}
            onChange={(value) => {
              setSignature(value);
              revalidate({ signature: value });
            }}
          />
        </Step>

        <Step number={4} title="Consent">
          <div
            className={cn(
              "flex gap-3 rounded-xl border p-4 transition-colors",
              errors.consent ? "border-rose-300 bg-rose-50/50" : consent ? "border-brand-200 bg-brand-50/60" : "border-zinc-200",
            )}
          >
            <input
              id={FIELD_IDS.consent}
              name="consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                revalidate({ consent: e.target.checked });
              }}
              aria-invalid={errors.consent ? true : undefined}
              aria-describedby={errors.consent ? "consent-error" : undefined}
              className="mt-0.5 size-5 shrink-0 cursor-pointer rounded accent-brand-700"
            />
            <label htmlFor={FIELD_IDS.consent} className="cursor-pointer text-sm leading-6 text-zinc-700">
              {CONSENT_TEXT}
            </label>
          </div>
          {errors.consent && (
            <p id="consent-error" className="mt-2 text-sm text-rose-700">{errors.consent}</p>
          )}
          {privacyHref && (
            <p className="mt-2 text-xs text-zinc-500">
              How we use and protect your information:{" "}
              <a href={privacyHref} target="_blank" className="font-medium text-brand-700 underline underline-offset-2">
                privacy notice
              </a>{" "}
              (opens in a new tab, so you won&apos;t lose your progress).
            </p>
          )}
        </Step>

        <div className="border-t border-zinc-100 bg-zinc-50/60 px-5 py-5 sm:px-6">
          {onGenerateTestPdf && (
            <div className="mb-4 space-y-2 border-b border-dashed border-zinc-200 pb-4">
              <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">Testing</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="secondary" className="flex-1" onClick={handleGenerateTestPdf} disabled={generating}>
                  <DocumentIcon className="size-4" />
                  {generating ? "Creating test PDF…" : "Generate test PDF"}
                </Button>
                {hasTestPdf && (
                  <Button variant="secondary" className="flex-1" onClick={onDownloadTestPdf}>
                    <DownloadIcon className="size-4" />
                    Download test PDF
                  </Button>
                )}
              </div>
              <p role="status" aria-live="polite" className={cn("text-xs", testPdfMessage?.tone === "error" ? "text-rose-700" : "text-zinc-500")}>
                {testPdfMessage?.text ?? "Places your photo, signature, name and today's date on the document, in your browser only."}
              </p>
            </div>
          )}
          {submitError && (
            <p role="alert" className="mb-3 flex items-start gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-800">
              <AlertIcon className="mt-0.5 size-4 shrink-0" />
              {submitError}
            </p>
          )}
          <Button type="submit" size="lg" className="w-full" disabled={isPending || submitting}>
            {submitting ? submittingLabel : isPending ? "Submitting…" : "Submit signed document"}
            {submitting || isPending ? (
              <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
            ) : (
              <ArrowRightIcon className="size-5" />
            )}
          </Button>
          <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-xs text-zinc-500">
            <ShieldIcon className="mt-px size-4 shrink-0 text-brand-500" />
            {footerNote}
          </p>
        </div>
      </form>
    </Card>
  );
}
