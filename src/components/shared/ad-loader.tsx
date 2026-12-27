"use client";

import { MorphLoader } from "@/components/shared/morph-loader";

/**
 * Loading state: the ring loader and one line of text.
 * Full size sits in the exact centre of the screen over a lightly blurred page; `compact` stays inline (lists, tables).
 */
export function AdLoader({ label, compact = false, className = "" }: { label?: string; compact?: boolean; className?: string }) {
  const body = (
    <>
      <MorphLoader size={compact ? 56 : 84} />
      <p className="text-sm font-medium text-muted-foreground">{label || "Loading…"}</p>
    </>
  );
  if (compact) {
    return <div data-loader role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-4 py-8 text-center ${className}`}>{body}</div>;
  }
  return (
    <div data-loader role="status" aria-live="polite" className={`fixed inset-0 z-[150] grid place-items-center bg-background/40 backdrop-blur-[2px] ${className}`}>
      <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-10 py-8 text-center shadow-xl ring-1 ring-black/5">{body}</div>
    </div>
  );
}
