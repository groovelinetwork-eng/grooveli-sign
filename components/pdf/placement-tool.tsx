"use client";

import type { PageViewport } from "pdfjs-dist";
import { useMemo, useRef, useState, type PointerEvent } from "react";
import { PdfViewer, type PdfSource } from "@/components/pdf/pdf-viewer";
import { PlacementGuides, fieldToScreenRect, screenToPdfPoint } from "@/components/pdf/placement-guides";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { TrashIcon } from "@/components/ui/icons";
import {
  FIELD_SOURCE_LABELS,
  roundField,
  validatePlacement,
  type DocumentTemplate,
  type FieldSource,
  type PageSize,
  type PlacementField,
} from "@/lib/pdf/placement";
import { cn } from "@/lib/utils";

type DrawnField = PlacementField;

const MIN_SIZE = 4; // points; ignores accidental clicks

/**
 * Lets HR or a developer measure placement boxes on any PDF by dragging on the page.
 * Outputs coordinates ready to paste into a template file. The PDF never leaves the browser.
 */
export function PlacementTool({ sampleTemplate }: { sampleTemplate: DocumentTemplate }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<{ name: string; data: Uint8Array } | null>(null);
  const [drawMode, setDrawMode] = useState(true);
  const [nextSource, setNextSource] = useState<FieldSource>("signature");
  const [fields, setFields] = useState<DrawnField[]>([]);
  const [pageSizes, setPageSizes] = useState<PageSize[]>([]);
  const [pointer, setPointer] = useState<{ page: number; x: number; y: number } | null>(null);
  const [copied, setCopied] = useState(false);

  const source = useMemo<PdfSource>(() => (file ? { data: file.data } : { url: sampleTemplate.pdfUrl }), [file, sampleTemplate.pdfUrl]);
  const problems = useMemo(() => (pageSizes.length ? validatePlacement(fields, pageSizes) : []), [fields, pageSizes]);
  const json = JSON.stringify(fields.map(({ id, label, source, page, x, y, width, height }) => ({ id, label, source, page, x, y, width, height })), null, 2);

  async function openFile(f: File | undefined) {
    if (!f) return;
    if (f.type !== "application/pdf" && !f.name.toLowerCase().endsWith(".pdf")) return;
    setFile({ name: f.name, data: new Uint8Array(await f.arrayBuffer()) });
    setFields([]);
    setPageSizes([]);
  }

  function addField(page: number, rect: { x: number; y: number; width: number; height: number }) {
    setFields((prev) => {
      const count = prev.filter((f) => f.source === nextSource).length;
      const id = count ? `${nextSource}-${count + 1}` : nextSource;
      return [...prev, roundField({ id, label: FIELD_SOURCE_LABELS[nextSource], source: nextSource, page, ...rect })];
    });
  }

  async function copyJson() {
    await navigator.clipboard.writeText(json);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-5 xl:items-start">
      <Card className="overflow-hidden xl:col-span-3" aria-label="PDF with placement boxes">
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-100 px-4 py-3 sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-brand-950">{file ? file.name : sampleTemplate.title}</p>
            <p className="text-xs text-zinc-500">{file ? "Opened from your computer. It stays on this device." : "Generated test document"}</p>
          </div>
          <input
            ref={fileInputRef}
            id="placement-pdf"
            type="file"
            accept="application/pdf,.pdf"
            className="peer sr-only"
            onChange={(e) => openFile(e.target.files?.[0])}
          />
          <label
            htmlFor="placement-pdf"
            className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-brand-950 shadow-sm hover:bg-brand-50 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600"
          >
            Open a PDF…
          </label>
          {file && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFile(null);
                setFields([]);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
            >
              Use test document
            </Button>
          )}
        </div>

        <PdfViewer
          key={file ? `file:${file.name}:${file.data.length}` : "sample"}
          source={source}
          title={file ? file.name : sampleTemplate.title}
          onLoad={({ pageSizes }) => setPageSizes(pageSizes)}
          className="h-[72vh] min-h-[460px]"
          renderPageOverlay={({ pageNumber, viewport }) => (
            <>
              {!file && <PlacementGuides fields={sampleTemplate.fields} pageNumber={pageNumber} viewport={viewport} />}
              <PlacementGuides fields={fields} pageNumber={pageNumber} viewport={viewport} tone="brand" />
              <DrawLayer
                enabled={drawMode}
                pageNumber={pageNumber}
                viewport={viewport}
                onDrawn={(rect) => addField(pageNumber, rect)}
                onHover={setPointer}
              />
            </>
          )}
        />
        <p className="border-t border-zinc-100 px-4 py-2 text-xs tabular-nums text-zinc-600 sm:px-5" aria-live="off">
          {pointer
            ? `Page ${pointer.page} · x ${pointer.x.toFixed(1)} · y ${pointer.y.toFixed(1)} points (from bottom-left)`
            : "Move over the page to see its coordinates."}
        </p>
      </Card>

      <div className="space-y-6 xl:col-span-2">
        <Card>
          <CardHeader title="1. Draw a box" description="Choose what goes in the box, then drag across the page." />
          <div className="space-y-4 px-5 py-4 sm:px-6">
            <div>
              <label htmlFor="next-source" className="text-sm font-medium text-brand-950">
                Next box is for
              </label>
              <select
                id="next-source"
                value={nextSource}
                onChange={(e) => setNextSource(e.target.value as FieldSource)}
                className="mt-1.5 block h-10 w-full rounded-lg border border-zinc-300 bg-white px-3 text-sm text-brand-950 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30"
              >
                {(Object.keys(FIELD_SOURCE_LABELS) as FieldSource[]).map((s) => (
                  <option key={s} value={s}>
                    {FIELD_SOURCE_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2.5 text-sm text-zinc-700">
              <input type="checkbox" checked={drawMode} onChange={(e) => setDrawMode(e.target.checked)} className="size-4 accent-brand-700" />
              Drawing on (turn off to scroll the page by touch)
            </label>
            <p className="text-xs text-zinc-500">
              {file
                ? "Purple boxes are the ones you've drawn."
                : "Blue boxes show the current test template. Purple boxes are the ones you've drawn."}
            </p>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="2. Check and copy"
            description="Coordinates are in PDF points from each page's bottom-left corner."
            action={
              fields.length > 0 && (
                <Button size="sm" variant="secondary" onClick={copyJson}>
                  {copied ? "Copied" : "Copy JSON"}
                </Button>
              )
            }
          />
          <div className="px-5 py-4 sm:px-6">
            {fields.length === 0 ? (
              <p className="text-sm text-zinc-500">No boxes yet.</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {fields.map((f) => (
                  <li key={f.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-brand-950">{f.label}</p>
                      <p className="text-xs tabular-nums text-zinc-500">
                        Page {f.page} · x {f.x} · y {f.y} · {f.width} × {f.height}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFields((prev) => prev.filter((p) => p.id !== f.id))}
                      className="inline-flex size-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-brand-600"
                    >
                      <TrashIcon className="size-4" />
                      <span className="sr-only">Remove {f.label} box</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {problems.length > 0 && (
              <ul role="alert" className="mt-3 list-disc rounded-lg bg-amber-50 py-2 pl-8 pr-3 text-xs text-amber-800">
                {problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            )}
            {fields.length > 0 && (
              <pre className="mt-4 max-h-64 overflow-auto rounded-lg bg-brand-950 p-3 font-mono text-xs leading-5 text-brand-100">{json}</pre>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

function DrawLayer({
  enabled,
  pageNumber,
  viewport,
  onDrawn,
  onHover,
}: {
  enabled: boolean;
  pageNumber: number;
  viewport: PageViewport;
  onDrawn: (rect: { x: number; y: number; width: number; height: number }) => void;
  onHover: (p: { page: number; x: number; y: number } | null) => void;
}) {
  const [start, setStart] = useState<{ x: number; y: number } | null>(null);
  const [current, setCurrent] = useState<{ x: number; y: number } | null>(null);

  function local(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function toPdfRect(a: { x: number; y: number }, b: { x: number; y: number }) {
    const p1 = screenToPdfPoint(a.x, a.y, viewport);
    const p2 = screenToPdfPoint(b.x, b.y, viewport);
    return {
      x: Math.min(p1.x, p2.x),
      y: Math.min(p1.y, p2.y),
      width: Math.abs(p2.x - p1.x),
      height: Math.abs(p2.y - p1.y),
    };
  }

  const draft = start && current ? fieldToScreenRect(toPdfRect(start, current), viewport) : null;

  return (
    <div
      className={cn("absolute inset-0", enabled ? "cursor-crosshair touch-none" : "pointer-events-none")}
      onPointerDown={(e) => {
        if (!enabled || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        const p = local(e);
        setStart(p);
        setCurrent(p);
      }}
      onPointerMove={(e) => {
        const p = local(e);
        const pdf = screenToPdfPoint(p.x, p.y, viewport);
        onHover({ page: pageNumber, ...pdf });
        if (start) setCurrent(p);
      }}
      onPointerLeave={() => !start && onHover(null)}
      onPointerUp={(e) => {
        if (start) {
          const rect = toPdfRect(start, local(e));
          if (rect.width >= MIN_SIZE && rect.height >= MIN_SIZE) onDrawn(rect);
        }
        setStart(null);
        setCurrent(null);
      }}
      onPointerCancel={() => {
        setStart(null);
        setCurrent(null);
      }}
    >
      {draft && <div className="pointer-events-none absolute border-2 border-brand-600 bg-brand-500/15" style={draft} />}
    </div>
  );
}
