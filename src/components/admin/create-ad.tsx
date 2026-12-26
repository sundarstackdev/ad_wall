"use client";

import { useEffect, useMemo, useState } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { api } from "@/lib/client";
import { FormModal, SelectField, TextAreaField, TextField } from "@/components/admin/ui";

type FieldDef = { key: string; label: string; type: "text" | "number" | "select"; options?: string[]; required?: boolean };
type Meta = {
  categories: { _id: string; name: string; slug: string }[];
  subcategories: { _id: string; name: string; category: string; fields: FieldDef[] }[];
  locations: { _id: string; city: string; state: string; zip?: string; lat?: number; lng?: number }[];
  expiry: { label: string; days: number; isDefault?: boolean }[];
};

const blank = { categoryId: "", subCategoryId: "", title: "", description: "", priceType: "fixed", price: "", state: "", locationId: "", contactName: "", contactPhone: "", contactEmail: "", durationDays: "", showPhone: true, publish: "yes" };

/** Lets an admin post an ad on someone's behalf: the same fields as the public form, published straight away. */
export function CreateAdModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [form, setForm] = useState({ ...blank });
  const [attrs, setAttrs] = useState<Record<string, string>>({});
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open || meta) return;
    api<Meta>("/api/meta").then((result) => { if (result.success && result.data) setMeta(result.data); else toast.error(result.message); });
  }, [open, meta]);

  useEffect(() => { if (open) { setForm({ ...blank }); setAttrs({}); setImages([]); } }, [open]);

  const subs = useMemo(() => (meta?.subcategories || []).filter((sub) => sub.category === form.categoryId), [meta, form.categoryId]);
  const sub = subs.find((item) => item._id === form.subCategoryId);
  const states = useMemo(() => [...new Set((meta?.locations || []).map((item) => item.state))].sort(), [meta]);
  const towns = useMemo(() => (meta?.locations || []).filter((item) => item.state === form.state), [meta, form.state]);
  const set = (patch: Partial<typeof blank>) => setForm((current) => ({ ...current, ...patch }));

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    for (const file of Array.from(files).slice(0, 5 - images.length)) {
      const body = new FormData();
      body.append("file", file);
      const result = await api<{ url: string }>("/api/admin/upload", { method: "POST", body });
      if (!result.success || !result.data) toast.error(result.message);
      else setImages((current) => [...current, result.data!.url].slice(0, 5));
    }
    setUploading(false);
  }

  async function submit() {
    const town = towns.find((item) => item._id === form.locationId);
    if (!form.categoryId || !form.subCategoryId) return toast.error("Choose a category and a type");
    if (!town) return toast.error("Choose a state and a town");
    const missing = (sub?.fields || []).find((field) => field.required && !String(attrs[field.key] || "").trim());
    if (missing) return toast.error(`Fill in ${missing.label}`);
    setBusy(true);
    const result = await api("/api/admin/ads/create", {
      method: "POST",
      body: JSON.stringify({
        categoryId: form.categoryId,
        subCategoryId: form.subCategoryId,
        title: form.title,
        description: form.description,
        priceType: form.priceType,
        price: form.priceType === "fixed" || form.priceType === "negotiable" ? Number(form.price) : 0,
        attributes: Object.fromEntries(Object.entries(attrs).filter(([, value]) => String(value).trim() !== "").map(([key, value]) => [key, sub?.fields.find((field) => field.key === key)?.type === "number" ? Number(value) : value])),
        images: images.map((url) => ({ url, publicId: "" })),
        contactName: form.contactName,
        contactEmail: form.contactEmail,
        contactPhone: form.contactPhone,
        showPhone: form.showPhone,
        locationId: town._id,
        city: town.city,
        zip: town.zip || "",
        lat: typeof town.lat === "number" ? town.lat : null,
        lng: typeof town.lng === "number" ? town.lng : null,
        durationDays: Number(form.durationDays) || meta?.expiry.find((item) => item.isDefault)?.days || meta?.expiry[0]?.days || 180,
        isPrivateSeller: false,
        publish: form.publish === "yes",
      }),
    });
    setBusy(false);
    if (!result.success) return toast.error(result.message);
    toast.success(result.message);
    onDone();
    onClose();
  }

  return (
    <FormModal open={open} title="Create an ad" onClose={onClose} onSubmit={submit} submitLabel={form.publish === "yes" ? "Create and publish" : "Create and send to review"} busy={busy} wide>
      {!meta ? (
        <p className="flex items-center gap-2 py-6 text-sm text-inkmute"><Loader2 className="h-4 w-4 animate-spin" /> Loading categories and towns…</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField label="Category" required value={form.categoryId} onChange={(event) => { set({ categoryId: event.target.value, subCategoryId: "" }); setAttrs({}); }}>
            <option value="">Select category</option>
            {meta.categories.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
          </SelectField>
          <SelectField label="Type" required value={form.subCategoryId} disabled={!form.categoryId} onChange={(event) => { set({ subCategoryId: event.target.value }); setAttrs({}); }}>
            <option value="">{form.categoryId ? "Select type" : "Choose a category first"}</option>
            {subs.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
          </SelectField>
          <TextField label="Title" required className="sm:col-span-2" value={form.title} maxLength={100} onChange={(event) => set({ title: event.target.value })} hint="At least 5 characters. Include the brand, model or service." />
          <TextAreaField label="Description" required className="sm:col-span-2" value={form.description} onChange={(event) => set({ description: event.target.value })} hint="At least 20 characters. Condition, age and what is included." />
          <SelectField label="Price type" required value={form.priceType} onChange={(event) => set({ priceType: event.target.value })}>
            <option value="fixed">Fixed price</option>
            <option value="negotiable">Negotiable</option>
            <option value="free">Free</option>
            <option value="contact">Contact for price</option>
          </SelectField>
          {(form.priceType === "fixed" || form.priceType === "negotiable") && <TextField label="Price (₹)" required inputMode="numeric" value={form.price} onChange={(event) => set({ price: event.target.value.replace(/[^0-9.]/g, "") })} />}
          {(sub?.fields || []).map((field) => field.type === "select" ? (
            <SelectField key={field.key} label={field.label} required={field.required} value={attrs[field.key] || ""} onChange={(event) => setAttrs({ ...attrs, [field.key]: event.target.value })}>
              <option value="">Select {field.label.toLowerCase()}</option>
              {(field.options || []).map((option) => <option key={option}>{option}</option>)}
            </SelectField>
          ) : (
            <TextField key={field.key} label={field.label} required={field.required} inputMode={field.type === "number" ? "numeric" : undefined} value={attrs[field.key] || ""} onChange={(event) => setAttrs({ ...attrs, [field.key]: event.target.value })} />
          ))}
          <SelectField label="State" required value={form.state} onChange={(event) => set({ state: event.target.value, locationId: "" })}>
            <option value="">Select state</option>
            {states.map((item) => <option key={item}>{item}</option>)}
          </SelectField>
          <SelectField label="Town" required value={form.locationId} disabled={!form.state} onChange={(event) => set({ locationId: event.target.value })}>
            <option value="">{form.state ? "Select town" : "Choose a state first"}</option>
            {towns.map((item) => <option key={item._id} value={item._id}>{item.city}</option>)}
          </SelectField>
          <TextField label="Contact name" required value={form.contactName} onChange={(event) => set({ contactName: event.target.value })} hint="The person or shop the buyer will call." />
          <TextField label="Phone number" required type="tel" value={form.contactPhone} onChange={(event) => set({ contactPhone: event.target.value })} placeholder="+91 98765 43210" />
          <TextField label="Email" required type="email" value={form.contactEmail} onChange={(event) => set({ contactEmail: event.target.value })} hint="Never shown publicly." />
          <SelectField label="Show phone number on the ad" value={form.showPhone ? "yes" : "no"} onChange={(event) => set({ showPhone: event.target.value === "yes" })}>
            <option value="yes">Yes, show it</option>
            <option value="no">No, keep it hidden</option>
          </SelectField>
          <SelectField label="Stays live for" value={form.durationDays} onChange={(event) => set({ durationDays: event.target.value })}>
            <option value="">Default</option>
            {meta.expiry.map((item) => <option key={item.days} value={item.days}>{item.label}</option>)}
          </SelectField>
          <SelectField label="After saving" value={form.publish} onChange={(event) => set({ publish: event.target.value })}>
            <option value="yes">Publish straight away</option>
            <option value="no">Send to the moderation queue</option>
          </SelectField>
          <div className="sm:col-span-2">
            <p className="mb-1.5 text-[13px] font-semibold text-inkstone">Photos <span className="font-normal text-inkmute">(up to 5)</span></p>
            <div className="flex flex-wrap items-center gap-2">
              {images.map((url) => (
                <div key={url} className="relative h-20 w-24 overflow-hidden rounded-lg border border-harbor-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="h-full w-full object-cover" />
                  <button type="button" aria-label="Remove photo" onClick={() => setImages((current) => current.filter((item) => item !== url))} className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-black/60 text-white"><X className="h-3 w-3" /></button>
                </div>
              ))}
              {images.length < 5 && (
                <label className="grid h-20 w-24 cursor-pointer place-items-center rounded-lg border border-dashed border-harbor-300 text-[12px] font-semibold text-brand hover:bg-harbor-50">
                  <span className="grid place-items-center gap-1">{uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}{uploading ? "Uploading" : "Add photos"}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" disabled={uploading} onChange={(event) => { upload(event.target.files); event.target.value = ""; }} />
                </label>
              )}
            </div>
          </div>
        </div>
      )}
    </FormModal>
  );
}
