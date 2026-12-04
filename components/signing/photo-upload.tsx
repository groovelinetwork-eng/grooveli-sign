"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { TrashIcon, UploadIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

type Props = {
  id: string;
  onChange: (file: File | null) => void;
  error?: string;
  describedBy?: string;
};

/**
 * Passport photograph picker with drag-and-drop and a preview.
 * The image stays in the browser; nothing is uploaded in this milestone.
 */
export function PhotoUpload({ id, onChange, error, describedBy }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ url: string; name: string } | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  function handleFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setLocalError("Please choose a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError("This image is larger than 5 MB. Please choose a smaller one.");
      return;
    }
    setLocalError(null);
    const reader = new FileReader();
    reader.onload = () => setPreview({ url: String(reader.result), name: file.name });
    reader.readAsDataURL(file);
    onChange(file);
  }

  function remove() {
    setPreview(null);
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
    inputRef.current?.focus();
  }

  const shownError = localError ?? error;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <div>
      {/* Always present so keyboard focus and error links have a target */}
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="peer sr-only"
        aria-label={preview ? "Replace passport photograph" : "Passport photograph"}
        aria-invalid={shownError ? true : undefined}
        aria-describedby={cn(hintId, shownError && errorId, describedBy) || undefined}
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {preview ? (
        <div className="flex items-center gap-4 rounded-xl border border-zinc-200 bg-zinc-50/60 p-3 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500/40">
          <Image
            src={preview.url}
            alt="Preview of your passport photograph"
            width={72}
            height={90}
            unoptimized
            className="h-[90px] w-[72px] rounded-lg object-cover ring-1 ring-zinc-200"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-brand-950">{preview.name}</p>
            <p id={hintId} className="text-xs text-zinc-500">Photo ready</p>
          </div>
          <button
            type="button"
            onClick={remove}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-white hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <TrashIcon className="size-4" />
            Remove<span className="sr-only"> photograph</span>
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors",
            "peer-focus-visible:border-brand-500 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-500/30",
            dragging ? "border-brand-500 bg-brand-50" : "border-zinc-300 bg-zinc-50/50 hover:border-brand-300 hover:bg-brand-50/50",
            shownError && "border-rose-400",
          )}
        >
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-white text-brand-600 shadow-sm ring-1 ring-zinc-200">
            <UploadIcon className="size-5" />
          </span>
          <span className="mt-3 text-sm font-medium text-brand-950">
            <span className="text-brand-700 underline decoration-brand-300 underline-offset-2">Choose a photo</span>
            <span className="hidden sm:inline"> or drag it here</span>
          </span>
          <span id={hintId} className="mt-1 text-xs text-zinc-500">
            Recent, clear, front-facing. JPG, PNG or WebP, up to 5 MB.
          </span>
        </label>
      )}
      {shownError && (
        <p id={errorId} className="mt-2 text-sm text-rose-700">
          {shownError}
        </p>
      )}
    </div>
  );
}
