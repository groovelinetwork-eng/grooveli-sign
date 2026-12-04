"use client";

import type { PDFDocumentLoadingTask, PDFPageProxy, PageViewport } from "pdfjs-dist";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronLeftIcon, ChevronRightIcon, FitWidthIcon, MinusIcon, PlusIcon } from "@/components/ui/icons";
import { loadPdfJs } from "@/lib/pdf/load-pdfjs";
import type { PageSize } from "@/lib/pdf/placement";
import { cn } from "@/lib/utils";

export type PdfSource = { url: string } | { data: Uint8Array };

export type PageOverlayContext = {
  pageNumber: number;
  /** The page's current on-screen viewport. Use it to convert between PDF points and screen pixels. */
  viewport: PageViewport;
};

type Props = {
  source: PdfSource;
  title: string;
  /** Extra controls shown at the end of the toolbar. */
  toolbarExtra?: ReactNode;
  /** Draws something on top of each page (placement guides, drawing tools). */
  renderPageOverlay?: (ctx: PageOverlayContext) => ReactNode;
  onLoad?: (info: { numPages: number; pageSizes: PageSize[] }) => void;
  className?: string;
};

const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];
const DEFAULT_ZOOM_INDEX = 2; // 100% = fit to width
const PAGE_PADDING = 24; // horizontal space around pages, in CSS pixels
const MAX_CANVAS_PIXELS = 16_000_000; // keeps phones (iOS especially) from running out of memory

const toolButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-zinc-700 transition-colors hover:bg-zinc-100 " +
  "focus-visible:outline-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

/**
 * Multi-page PDF viewer built on PDF.js.
 * Supports page navigation, zoom, scrolling and responsive, high-resolution rendering.
 * Pages are only drawn when they scroll near the screen, so long documents stay fast.
 */
export function PdfViewer({ source, title, toolbarExtra, renderPageOverlay, onLoad, className }: Props) {
  const url = "url" in source ? source.url : undefined;
  const data = "data" in source ? source.data : undefined;

  const pageInputId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const pendingScrollRatio = useRef<number | null>(null);
  const onLoadRef = useRef(onLoad);

  const [pages, setPages] = useState<PDFPageProxy[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX);
  const [containerWidth, setContainerWidth] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageDraft, setPageDraft] = useState<string | null>(null);

  useEffect(() => {
    onLoadRef.current = onLoad;
  });

  // Load the document.
  useEffect(() => {
    let cancelled = false;
    let task: PDFDocumentLoadingTask | null = null;

    loadPdfJs()
      .then(({ pdfjs, worker }) => {
        if (cancelled) return null;
        // PDF.js takes ownership of the bytes it is given, so pass a copy.
        task = pdfjs.getDocument(url ? { url, worker } : { data: data!.slice(), worker });
        return task.promise;
      })
      .then(async (doc) => {
        if (!doc || cancelled) return;
        const loaded = await Promise.all(Array.from({ length: doc.numPages }, (_, i) => doc.getPage(i + 1)));
        if (cancelled) return;
        setPages(loaded);
        setStatus("ready");
        onLoadRef.current?.({
          numPages: doc.numPages,
          pageSizes: loaded.map((p) => ({ width: p.view[2] - p.view[0], height: p.view[3] - p.view[1] })),
        });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Could not load PDF", error);
        setStatus("error");
      });

    return () => {
      cancelled = true;
      task?.destroy();
    };
  }, [url, data]);

  // Track the available width so pages fit the screen.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const zoom = ZOOM_STEPS[zoomIndex];
  const scale = useMemo(() => {
    if (!pages.length || !containerWidth) return 0;
    const baseWidth = pages[0].getViewport({ scale: 1 }).width;
    const fit = Math.max((containerWidth - PAGE_PADDING * 2) / baseWidth, 0.1);
    return fit * zoom;
  }, [pages, containerWidth, zoom]);

  // Keep the reading position steady when zooming.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el || pendingScrollRatio.current === null) return;
    el.scrollTop = pendingScrollRatio.current * el.scrollHeight;
    pendingScrollRatio.current = null;
  }, [scale]);

  function changeZoom(nextIndex: number) {
    const el = scrollRef.current;
    if (el && el.scrollHeight > 0) pendingScrollRatio.current = el.scrollTop / el.scrollHeight;
    setZoomIndex(Math.min(Math.max(nextIndex, 0), ZOOM_STEPS.length - 1));
  }

  function goToPage(n: number) {
    const target = Math.min(Math.max(n, 1), pages.length);
    const el = pageRefs.current[target - 1];
    if (el && scrollRef.current) {
      scrollRef.current.scrollTo({ top: el.offsetTop - 12, behavior: "smooth" });
    }
    setCurrentPage(target);
  }

  function handleScroll() {
    const container = scrollRef.current;
    if (!container) return;
    const marker = container.scrollTop + container.clientHeight * 0.35;
    let visible = 1;
    pageRefs.current.forEach((el, i) => {
      if (el && el.offsetTop <= marker) visible = i + 1;
    });
    if (visible !== currentPage) setCurrentPage(visible);
  }

  const numPages = pages.length;

  return (
    <div className={cn("flex flex-col overflow-hidden", className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-zinc-200 bg-white px-2 py-2 sm:px-3">
        <div className="flex items-center gap-1">
          <button type="button" className={toolButton} onClick={() => goToPage(currentPage - 1)} disabled={status !== "ready" || currentPage <= 1}>
            <ChevronLeftIcon className="size-5" />
            <span className="sr-only">Previous page</span>
          </button>
          <form
            className="flex items-center gap-1.5 text-sm text-zinc-600"
            onSubmit={(e) => {
              e.preventDefault();
              const n = Number.parseInt(pageDraft ?? "", 10);
              if (!Number.isNaN(n)) goToPage(n);
              setPageDraft(null);
            }}
          >
            <label htmlFor={pageInputId} className="sr-only">
              Page number
            </label>
            <input
              id={pageInputId}
              inputMode="numeric"
              autoComplete="off"
              value={pageDraft ?? String(currentPage)}
              onChange={(e) => setPageDraft(e.target.value.replace(/\D/g, ""))}
              onFocus={(e) => e.target.select()}
              onBlur={() => setPageDraft(null)}
              disabled={status !== "ready"}
              className="h-8 w-10 rounded-md border border-zinc-300 text-center text-sm tabular-nums text-brand-950 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30"
            />
            <span className="whitespace-nowrap tabular-nums">of {numPages || "–"}</span>
          </form>
          <button type="button" className={toolButton} onClick={() => goToPage(currentPage + 1)} disabled={status !== "ready" || currentPage >= numPages}>
            <ChevronRightIcon className="size-5" />
            <span className="sr-only">Next page</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button type="button" className={toolButton} onClick={() => changeZoom(zoomIndex - 1)} disabled={status !== "ready" || zoomIndex === 0}>
            <MinusIcon className="size-5" />
            <span className="sr-only">Zoom out</span>
          </button>
          <span className="w-12 text-center text-sm tabular-nums text-zinc-600" aria-live="polite">
            <span className="sr-only">Zoom </span>
            {Math.round(zoom * 100)}%
          </span>
          <button type="button" className={toolButton} onClick={() => changeZoom(zoomIndex + 1)} disabled={status !== "ready" || zoomIndex === ZOOM_STEPS.length - 1}>
            <PlusIcon className="size-5" />
            <span className="sr-only">Zoom in</span>
          </button>
          <button
            type="button"
            className={toolButton}
            onClick={() => changeZoom(DEFAULT_ZOOM_INDEX)}
            disabled={status !== "ready" || zoomIndex === DEFAULT_ZOOM_INDEX}
            title="Fit to width"
          >
            <FitWidthIcon className="size-5" />
            <span className="sr-only">Fit to width</span>
          </button>
          {toolbarExtra && <div className="ml-1 flex items-center gap-1 border-l border-zinc-200 pl-2">{toolbarExtra}</div>}
        </div>
      </div>

      {/* Pages */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        tabIndex={0}
        role="region"
        aria-label={`${title}: document viewer`}
        className="relative min-h-0 flex-1 overflow-auto overscroll-contain bg-zinc-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600"
      >
        {status === "loading" && (
          <div className="flex h-full min-h-60 items-center justify-center gap-3 text-sm text-zinc-500" role="status">
            <span className="size-5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" aria-hidden="true" />
            Loading document…
          </div>
        )}
        {status === "error" && (
          <div className="flex h-full min-h-60 flex-col items-center justify-center gap-2 px-6 text-center text-sm" role="alert">
            <p className="font-medium text-rose-700">This document couldn&apos;t be displayed.</p>
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-brand-700 underline underline-offset-2">
                Open the PDF in a new tab
              </a>
            )}
          </div>
        )}
        {status === "ready" && scale > 0 && (
          <div className="flex w-max min-w-full flex-col items-center gap-4 py-4" style={{ paddingInline: PAGE_PADDING }}>
            {pages.map((page, i) => (
              <PdfPage
                key={i}
                page={page}
                pageNumber={i + 1}
                numPages={numPages}
                scale={scale}
                scrollRoot={scrollRef}
                containerRef={(el) => {
                  pageRefs.current[i] = el;
                }}
                renderOverlay={renderPageOverlay}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PdfPage({
  page,
  pageNumber,
  numPages,
  scale,
  scrollRoot,
  containerRef,
  renderOverlay,
}: {
  page: PDFPageProxy;
  pageNumber: number;
  numPages: number;
  scale: number;
  scrollRoot: React.RefObject<HTMLDivElement | null>;
  containerRef: (el: HTMLDivElement | null) => void;
  renderOverlay?: (ctx: PageOverlayContext) => ReactNode;
}) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [nearScreen, setNearScreen] = useState(false);
  const viewport = useMemo(() => page.getViewport({ scale }), [page, scale]);

  // Only draw pages that are on or near the screen.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearScreen(true);
          observer.disconnect();
        }
      },
      { root: scrollRoot.current, rootMargin: "600px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [scrollRoot]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!nearScreen || !canvas) return;
    let outputScale = window.devicePixelRatio || 1;
    const cssPixels = viewport.width * viewport.height;
    if (cssPixels * outputScale * outputScale > MAX_CANVAS_PIXELS) {
      outputScale = Math.sqrt(MAX_CANVAS_PIXELS / cssPixels);
    }
    canvas.width = Math.floor(viewport.width * outputScale);
    canvas.height = Math.floor(viewport.height * outputScale);
    const task = page.render({
      canvas,
      viewport,
      transform: outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined,
    });
    task.promise.catch((error: unknown) => {
      if (error instanceof Error && error.name === "RenderingCancelledException") return;
      console.error(`Could not draw page ${pageNumber}`, error);
    });
    return () => task.cancel();
  }, [page, viewport, nearScreen, pageNumber]);

  return (
    <div
      ref={(el) => {
        wrapperRef.current = el;
        containerRef(el);
      }}
      className="relative shrink-0 bg-white shadow-md shadow-zinc-900/10 ring-1 ring-zinc-900/5"
      style={{ width: viewport.width, height: viewport.height }}
      data-page-number={pageNumber}
    >
      <canvas ref={canvasRef} className="block size-full" role="img" aria-label={`Page ${pageNumber} of ${numPages}`} />
      {renderOverlay && <div className="absolute inset-0">{renderOverlay({ pageNumber, viewport })}</div>}
    </div>
  );
}
