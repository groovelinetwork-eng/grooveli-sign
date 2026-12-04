"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { EraserIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };

type Props = {
  id: string;
  /** Receives the signature as a PNG image (data URL), or null when cleared. */
  onChange: (signature: string | null) => void;
  error?: string;
  describedBy?: string;
};

const INK = "#1d1040";

/**
 * Handwritten signature pad for mouse, finger or stylus.
 * Strokes are kept in memory so the drawing survives screen rotation and resizing.
 */
export function SignaturePad({ id, onChange, error, describedBy }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Point[][]>([]);
  const drawingRef = useRef(false);
  const [isEmpty, setIsEmpty] = useState(true);

  const getContext = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return null;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    return { canvas, ctx, dpr };
  }, []);

  const redraw = useCallback(() => {
    const c = getContext();
    if (!c) return;
    const { canvas, ctx, dpr } = c;
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    for (const stroke of strokesRef.current) {
      if (stroke.length === 1) {
        ctx.beginPath();
        ctx.arc(stroke[0].x, stroke[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (const p of stroke.slice(1)) ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  }, [getContext]);

  // Match the canvas resolution to its on-screen size (sharp on high-density screens).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      redraw();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [redraw]);

  function pointFrom(e: PointerEvent<HTMLCanvasElement>): Point {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function handlePointerDown(e: PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    strokesRef.current.push([pointFrom(e)]);
    redraw();
  }

  function handlePointerMove(e: PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const stroke = strokesRef.current[strokesRef.current.length - 1];
    const prev = stroke[stroke.length - 1];
    const next = pointFrom(e);
    stroke.push(next);
    const c = getContext();
    if (!c) return;
    c.ctx.beginPath();
    c.ctx.moveTo(prev.x, prev.y);
    c.ctx.lineTo(next.x, next.y);
    c.ctx.stroke();
  }

  function handlePointerUp() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setIsEmpty(false);
    onChange(canvasRef.current?.toDataURL("image/png") ?? null);
  }

  function clear() {
    strokesRef.current = [];
    redraw();
    setIsEmpty(true);
    onChange(null);
  }

  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div>
      <div
        className={cn(
          "relative overflow-hidden rounded-xl border bg-white transition-colors",
          error ? "border-rose-400" : "border-zinc-300",
          "has-[canvas:focus-visible]:border-brand-500 has-[canvas:focus-visible]:ring-2 has-[canvas:focus-visible]:ring-brand-500/30",
        )}
      >
        <canvas
          ref={canvasRef}
          id={id}
          tabIndex={0}
          role="img"
          aria-label={isEmpty ? "Signature area, empty" : "Signature area, signature added"}
          aria-describedby={cn(hintId, error && errorId, describedBy) || undefined}
          className="block h-44 w-full cursor-crosshair touch-none outline-none sm:h-48"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
        {/* Signing line and prompt */}
        <div className="pointer-events-none absolute inset-x-6 bottom-10 border-b border-dashed border-zinc-300" aria-hidden="true" />
        <span className="pointer-events-none absolute bottom-4 left-6 text-xs text-zinc-400" aria-hidden="true">
          ✕ {isEmpty ? "Sign above this line" : "Signature"}
        </span>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p id={hintId} className="text-xs text-zinc-500">
          Use your mouse, finger or stylus to sign in the box.
        </p>
        <button
          type="button"
          onClick={clear}
          disabled={isEmpty}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-brand-800 hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:text-zinc-400 disabled:hover:bg-transparent"
        >
          <EraserIcon className="size-4" />
          Clear signature
        </button>
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  );
}
