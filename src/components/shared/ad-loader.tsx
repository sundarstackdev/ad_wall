"use client";

import { Loader2 } from "lucide-react";

/** Plain loading state: a spinner and one line of text. */
export function AdLoader({ label, compact = false, className = "" }: { label?: string; compact?: boolean; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={`flex flex-col items-center justify-center gap-3 text-center ${compact ? "py-8" : "min-h-[50vh] py-16"} ${className}`}>
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
      <p className="text-sm font-medium text-muted-foreground">{label || "Loading…"}</p>
    </div>
  );
}
