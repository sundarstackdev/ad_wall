"use client";

import { useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { api } from "@/lib/client";

/** One image for a record: a preview, an upload button and a remove button. Files go to the admin upload route. */
export function ImageUpload({ label, hint, value, onChange, folder = "categories", shape = "wide" }: { label: string; hint?: string; value: string; onChange: (url: string) => void; folder?: string; shape?: "wide" | "square" }) {
  const [busy, setBusy] = useState(false);
  async function upload(file: File) {
    setBusy(true);
    const body = new FormData();
    body.append("file", file);
    body.append("folder", folder);
    const result = await api<{ url: string }>("/api/admin/upload", { method: "POST", body });
    setBusy(false);
    if (!result.success || !result.data) toast.error(result.message);
    else onChange(result.data.url);
  }
  return (
    <div className="sm:col-span-2">
      <p className="mb-1.5 text-[13px] font-semibold text-inkstone">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        <div className={`relative grid place-items-center overflow-hidden rounded-lg border border-harbor-200 bg-harbor-50 ${shape === "square" ? "h-16 w-16" : "h-20 w-36"}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {value ? <img src={value} alt="" className={`h-full w-full ${shape === "square" ? "object-contain p-1.5" : "object-cover"}`} /> : <ImagePlus className="h-5 w-5 text-inkmute" />}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-harbor-200 bg-surface px-3 py-2 text-[13px] font-semibold text-brand hover:bg-harbor-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            {busy ? "Uploading" : value ? "Change image" : "Upload image"}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) upload(file); event.target.value = ""; }} />
          </label>
          {value && <button type="button" onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Remove</button>}
        </div>
      </div>
      {hint && <p className="mt-1.5 text-[12.5px] text-inkmute">{hint}</p>}
    </div>
  );
}
