import type { Metadata } from "next";
import Link from "next/link";
import { FullLogo, Logo } from "@/components/ui/logo";
import { ABANDONED_AFTER_HOURS, REQUEST_LOG_RETENTION_MONTHS, SIGNED_RETENTION_YEARS } from "@/lib/signing/cleanup";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How Grooveli Network Technology Ltd uses your information when you sign a document with Grooveli Sign.",
};

const CONTACT_EMAIL = "admin@groovelinetwork.com";
const LAST_UPDATED = "4 December 2026";

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-3">
      <h2 id={id} className="text-lg font-semibold tracking-tight text-brand-950">
        {title}
      </h2>
      {children}
    </section>
  );
}

const list = "list-disc space-y-1.5 pl-5 marker:text-brand-400";
const email = (
  <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-brand-700 underline underline-offset-2">
    {CONTACT_EMAIL}
  </a>
);

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[radial-gradient(ellipse_at_top,var(--color-brand-50),transparent_45%)]">
      <header className="border-b border-zinc-200/80 bg-white/85">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center px-4 sm:px-6">
          <Link href="/sign" className="rounded-md focus-visible:outline-2 focus-visible:outline-brand-600">
            <Logo />
          </Link>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8 flex justify-center">
          <FullLogo className="w-32 sm:w-36" />
        </div>
        <article className="space-y-8 rounded-2xl border border-zinc-200/80 bg-white px-5 py-8 text-[0.95rem] leading-7 text-zinc-700 shadow-sm sm:px-10">
          <header>
            <p className="text-sm font-medium text-accent-600">Grooveli Sign</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-brand-950 sm:text-3xl">Privacy notice</h1>
            <p className="mt-2 text-sm text-zinc-500">Last updated {LAST_UPDATED}</p>
          </header>

          <Section id="who" title="1. Who we are">
            <p>
              Grooveli Network Technology Ltd (&ldquo;Grooveli Network&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;), of 3 Efunleye
              Street, Adeniyi Jones, Ikeja, Lagos, Nigeria, is responsible for the personal information collected through
              Grooveli Sign, our online document signing service. We are the data controller for this information.
            </p>
            <p>If you have any questions about this notice or your information, email {email}.</p>
          </Section>

          <Section id="covers" title="2. What this notice covers">
            <p>
              This notice explains how we use your personal information when you read and sign a document through Grooveli
              Sign as part of our recruitment process, in line with the Nigeria Data Protection Act 2023.
            </p>
          </Section>

          <Section id="collect" title="3. The information we collect">
            <p>We collect the following directly from you when you sign:</p>
            <ul className={list}>
              <li>the document you upload, with its file name and number of pages;</li>
              <li>your full name, as you type it;</li>
              <li>your passport photograph;</li>
              <li>your signature, as you draw it;</li>
              <li>the date and time you signed;</li>
              <li>
                a digital fingerprint (a SHA-256 code) of the original and the signed document, so that any later change to
                either can be detected;
              </li>
              <li>the type of web browser and device you used (for example, &ldquo;Chrome on Windows&rdquo;);</li>
              <li>
                a scrambled form of your internet (IP) address. We never store your actual IP address. The scrambled form
                cannot be turned back into it, but it lets us recognise repeated requests from the same connection.
              </li>
            </ul>
            <p>
              We do not use facial recognition or any automated matching on your photograph. It is only viewed by our HR
              team to help confirm who signed.
            </p>
          </Section>

          <Section id="why" title="4. Why we use it and our legal basis">
            <p>We use your information to:</p>
            <ul className={list}>
              <li>
                record that you have read and accepted the document you signed, which sets out the terms of our recruitment
                service, before we begin the recruitment process with you;
              </li>
              <li>
                create a signed copy of the document, with a signature page added at the end, that you and our HR team can
                download;
              </li>
              <li>keep the service secure, for example by limiting how many uploads can be made from one connection.</li>
            </ul>
            <p>
              Our legal basis for recording your acceptance and creating the signed document is that it is necessary to take
              steps at your request before entering into a contract with you: your contractual agreement to our recruitment
              service before we start the process. Our legal basis for keeping the service secure is our legitimate interest
              in protecting the service and the people who use it from misuse.
            </p>
          </Section>

          <Section id="required" title="5. Do you have to give us this information?">
            <p>
              Yes, if you want to sign through Grooveli Sign: we cannot record your acceptance without your name,
              photograph, signature and the document. If you would prefer not to use this service, email {email} to discuss
              other options.
            </p>
          </Section>

          <Section id="share" title="6. Who can see your information">
            <ul className={list}>
              <li>
                <strong className="font-medium text-brand-950">Our HR team.</strong> Only authorised HR staff, each signing
                in with their own account, can view and download signed documents. They can view records but cannot change
                them.
              </li>
              <li>
                <strong className="font-medium text-brand-950">Our service provider.</strong> Supabase, Inc. provides the
                database and file storage behind Grooveli Sign and processes your information only on our behalf.
              </li>
            </ul>
            <p>We do not sell your information or share it with anyone else, unless the law requires us to.</p>
          </Section>

          <Section id="where" title="7. Where your information is stored">
            <p>
              Your information is stored in our service provider&rsquo;s data centre in London, United Kingdom, which means
              it is transferred outside Nigeria. The United Kingdom has comprehensive data protection laws, and we take the
              steps required by the Nigeria Data Protection Act 2023 to make sure your information continues to receive an
              adequate level of protection.
            </p>
          </Section>

          <Section id="keep" title="8. How long we keep it">
            <ul className={list}>
              <li>
                <strong className="font-medium text-brand-950">Signed documents and signing records:</strong>{" "}
                {SIGNED_RETENTION_YEARS} years from the date you sign, after which they are deleted automatically.
              </li>
              <li>
                <strong className="font-medium text-brand-950">Documents uploaded but not submitted:</strong> deleted
                automatically within {ABANDONED_AFTER_HOURS} hours.
              </li>
              <li>
                <strong className="font-medium text-brand-950">Security records</strong> (the scrambled IP address and the
                time of each upload or submission): {REQUEST_LOG_RETENTION_MONTHS} months, after which they are deleted automatically.
              </li>
            </ul>
          </Section>

          <Section id="protect" title="9. How we protect it">
            <ul className={list}>
              <li>Your information is sent over an encrypted connection.</li>
              <li>
                Documents are kept in private storage. They have no public links and can only be downloaded through links
                that expire within minutes.
              </li>
              <li>Only authorised HR staff with their own accounts can view signing records.</li>
              <li>Each signed document carries a fingerprint, so any later change can be detected.</li>
            </ul>
          </Section>

          <Section id="rights" title="10. Your rights">
            <p>Under the Nigeria Data Protection Act 2023, you have the right to:</p>
            <ul className={list}>
              <li>be told how your information is used (this notice);</li>
              <li>get a copy of the information we hold about you;</li>
              <li>have inaccurate information corrected;</li>
              <li>have your information deleted;</li>
              <li>ask us to restrict how we use your information;</li>
              <li>object to how we use your information;</li>
              <li>receive your information in a commonly used format, or have it sent to another organisation;</li>
              <li>withdraw your consent, where we rely on it;</li>
              <li>
                not be subject to decisions based solely on automated processing. Grooveli Sign makes no automated decisions
                about you.
              </li>
            </ul>
            <p>
              To use any of these rights, email {email}. Some rights have limits: for example, we may need to keep a record
              that you accepted a document for as long as described in section 8.
            </p>
          </Section>

          <Section id="complaints" title="11. Complaints">
            <p>
              If you are unhappy with how we have used your information, please contact us first at {email}. You also have
              the right to complain to the Nigeria Data Protection Commission (NDPC).
            </p>
          </Section>

          <Section id="changes" title="12. Changes to this notice">
            <p>
              We may update this notice from time to time. The date at the top shows when it was last changed.
            </p>
          </Section>
        </article>
      </main>

      <footer className="border-t border-zinc-200/80 px-4 py-6 text-center text-xs text-zinc-500">
        Grooveli Sign · a Grooveli Network service
      </footer>
    </div>
  );
}
