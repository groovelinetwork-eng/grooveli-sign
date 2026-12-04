"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { AlertIcon, ArrowRightIcon, ShieldIcon } from "@/components/ui/icons";
import { PhotoUpload } from "@/components/signing/photo-upload";
import { SignaturePad } from "@/components/signing/signature-pad";
import { cn } from "@/lib/utils";

type FieldKey = "fullName" | "photo" | "signature" | "consent";
type Errors = Partial<Record<FieldKey, string>>;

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
 * Candidate signing form (demo).
 * Checks each step in the browser, then moves to the confirmation page.
 * Nothing is sent or stored in this milestone.
 */
export function SigningForm({ successHref }: { successHref: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const [fullName, setFullName] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [signature, setSignature] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [attempted, setAttempted] = useState(false);

  function validate(values = { fullName, photo, signature, consent }): Errors {
    const next: Errors = {};
    if (values.fullName.trim().length < 2) next.fullName = "Enter your full legal name.";
    if (!values.photo) next.photo = "Upload a passport photograph.";
    if (!values.signature) next.signature = "Add your signature in the box.";
    if (!values.consent) next.consent = "Tick the box to confirm your consent.";
    return next;
  }

  // After the first submit attempt, update messages as the candidate fixes things.
  function revalidate(patch: Partial<{ fullName: string; photo: File | null; signature: string | null; consent: boolean }>) {
    if (attempted) setErrors(validate({ fullName, photo, signature, consent, ...patch }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAttempted(true);
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    // Demo only: no data leaves the browser.
    startTransition(() => router.push(successHref));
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
              I have read and understood this undertaking. I agree that my electronic signature and photograph may be used to
              confirm my acceptance of it.
            </label>
          </div>
          {errors.consent && (
            <p id="consent-error" className="mt-2 text-sm text-rose-700">{errors.consent}</p>
          )}
        </Step>

        <div className="border-t border-zinc-100 bg-zinc-50/60 px-5 py-5 sm:px-6">
          <Button type="submit" size="lg" className="w-full" disabled={isPending}>
            {isPending ? "Submitting…" : "Submit signed undertaking"}
            {!isPending && <ArrowRightIcon className="size-5" />}
          </Button>
          <p className="mt-3 flex items-start justify-center gap-1.5 text-center text-xs text-zinc-500">
            <ShieldIcon className="mt-px size-4 shrink-0 text-brand-500" />
            Demo version: your details stay on this device and are not sent or stored.
          </p>
        </div>
      </form>
    </Card>
  );
}
