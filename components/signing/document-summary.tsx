import { Card } from "@/components/ui/card";
import { DocumentIcon } from "@/components/ui/icons";

type DocumentInfo = {
  title: string;
  issuer: string;
  reference: string;
  pages: string;
  dueLabel: string;
  summary: string;
};

export function DocumentSummary({ document }: { document: DocumentInfo }) {
  const details = [
    { label: "Issued by", value: document.issuer },
    { label: "Reference", value: document.reference },
    { label: "Pages", value: document.pages },
    { label: "Please sign by", value: document.dueLabel },
  ];

  return (
    <Card className="p-5 sm:p-6" aria-labelledby="document-title">
      <div className="flex items-start gap-4">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
          <DocumentIcon className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-accent-600">Document for signature</p>
          <h1 id="document-title" className="mt-1 text-xl font-semibold tracking-tight text-brand-950 sm:text-2xl">
            {document.title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-zinc-600">{document.summary}</p>
        </div>
      </div>
      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-zinc-100 pt-5 sm:grid-cols-4">
        {details.map((d) => (
          <div key={d.label}>
            <dt className="text-xs text-zinc-500">{d.label}</dt>
            <dd className="mt-0.5 text-sm font-medium text-brand-950">{d.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
