"use client";

import { RingSpinner } from "@/components/shared/ring-spinner";

/** Loading state: the ring loader and one line of text. */
export function AdLoader({ label, compact = false, className = "" }: { label?: string; compact?: boolean; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-4 text-center ${compact ? "py-8" : "min-h-[50vh] py-16"} ${className}`}>
      <RingSpinner className="h-14 w-14 text-primary" dotClassName="bg-[#e8620c]" />
      <p className="text-sm font-medium text-muted-foreground">{label || "Loading…"}</p>
    </div>
  );
}
