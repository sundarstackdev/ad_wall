"use client";

import { PAID_ADS } from "@/lib/features";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, ChevronLeft, ChevronRight, ImagePlus, MapPin, Trash2 } from "lucide-react";
import { toast } from "@/components/shared/feedback";
import { api, priceLabel } from "@/lib/client";
import { normalizeIndianMobile } from "@/lib/validators/auth";
import type { FieldDef, PublicAd, SessionUser } from "@/types";
import dynamic from "next/dynamic";
import { Dropdown } from "@/components/shared/dropdown";
import { AdLoader } from "@/components/shared/ad-loader";
import { PlacementStep, QuoteCard, emptyCampaign, quoteFor, type CampaignDraft } from "@/components/customer/placement-step";
import { MEDIA_LABEL, money, type AdMasters } from "@/lib/pricing";
import { RingSpinner } from "@/components/shared/ring-spinner";

const MapPicker = dynamic(() => import("@/components/shared/map-picker").then((mod) => mod.MapPicker), { ssr: false, loading: () => <div className="h-72 animate-pulse rounded-lg bg-muted" /> });

type Meta = {
  categories: { _id: string; name: string; slug: string }[];
  subcategories: { _id: string; name: string; slug?: string; category: string; fields: FieldDef[] }[];
  locations: { _id: string; city: string; state: string; zip?: string; lat?: number; lng?: number }[];
  expiry: { label: string; days: number; isDefault?: boolean }[];
  advertising?: AdMasters;
};

type Draft = {
  categoryId: string;
  subCategoryId: string;
  title: string;
  description: string;
  price: string;
  priceType: "fixed" | "negotiable" | "free" | "contact";
  attributes: Record<string, string>;
  images: { url: string; publicId: string }[];
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  showPhone: boolean;
  locationId: string;
  city: string;
  zip: string;
  lat: number | null;
  lng: number | null;
  durationDays: number;
  campaign: CampaignDraft;
  isPrivateSeller: boolean;
  website: string;
};

type StepKey = "category" | "details" | "photos" | "placement" | "contact" | "review";

const inputClass = "h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20";

function Field({ label, hint, required, children }: { label: string; hint?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}{required && <span className="text-danger"> *</span>}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </label>
  );
}

const empty: Draft = {
  categoryId: "",
  subCategoryId: "",
  title: "",
  description: "",
  price: "",
  priceType: "fixed",
  attributes: {},
  images: [],
  contactName: "",
  contactEmail: "",
  contactPhone: "",
  showPhone: false,
  locationId: "",
  city: "",
  zip: "",
  lat: null,
  lng: null,
  durationDays: 0,
  campaign: emptyCampaign,
  isPrivateSeller: true,
  website: "",
};

export function PostWizard({ editId, trade }: { editId?: string; trade?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const firstStep = useRef(true);

  // every time the step changes, bring the top of the form into view
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [step]);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [draft, setDraft] = useState<Draft>(empty);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [pending, setPending] = useState(false);
  const [emailIssue, setEmailIssue] = useState("");
  const [phoneIssue, setPhoneIssue] = useState("");
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [showMap, setShowMap] = useState(false);
  const [stateName, setStateName] = useState("");
  const subs = useMemo(() => meta?.subcategories.filter((item) => item.category === draft.categoryId) || [], [meta, draft.categoryId]);
  // Local Pros (plumber, electrician...) list for free, so they skip the paid placement step.
  const proCategory = meta?.categories.find((item) => item.slug === "local-pros");
  const isPro = Boolean(proCategory && proCategory._id === draft.categoryId);
  const ads = PAID_ADS && !isPro && meta?.advertising && meta.advertising.places.length > 0 && meta.advertising.durations.length > 0 ? meta.advertising : undefined;
  const quote = useMemo(() => quoteFor(draft.campaign, ads), [draft.campaign, ads]);
  const fields = subs.find((item) => item._id === draft.subCategoryId)?.fields || [];

  const steps = useMemo<{ key: StepKey; label: string; hint: string }[]>(() => [
    { key: "category", label: "Category", hint: "Pick the category and type that fit your ad best." },
    { key: "details", label: "Details", hint: "Say clearly what you are offering. Honest details get better replies." },
    { key: "photos", label: "Photos", hint: "Ads with clear photos get far more replies." },
    ...(ads ? [{ key: "placement" as StepKey, label: "Promotion", hint: "Choose where and for how long your ad is shown." }] : []),
    { key: "contact", label: "Contact", hint: "Tell buyers where you are and how to reach you." },
    { key: "review", label: "Review", hint: "Check everything once, then submit." },
  ], [ads]);
  const index = Math.min(step, steps.length - 1);
  const current = steps[index];
  const at = (key: StepKey) => steps.findIndex((item) => item.key === key);

  const states = useMemo(() => [...new Set((meta?.locations || []).map((item) => item.state))].sort(), [meta]);
  const towns = useMemo(() => (meta?.locations || []).filter((item) => item.state === stateName).sort((a, b) => a.city.localeCompare(b.city)), [meta, stateName]);
  const chosen = meta?.locations.find((item) => item._id === draft.locationId);
  useEffect(() => {
    if (chosen) setStateName(chosen.state);
  }, [chosen]);

  useEffect(() => {
    const saved = localStorage.getItem("ca_ad_draft");
    if (saved && !editId) setDraft({ ...empty, ...JSON.parse(saved) });
    api<{ user: SessionUser }>("/api/auth/me").then((result) => {
      if (!result.success || !result.data?.user) {
        router.push(`/login?next=${encodeURIComponent(editId ? `/post?edit=${editId}` : trade ? `/post?trade=${trade}` : "/post")}`);
        return;
      }
      setUser(result.data.user);
      setDraft((current) => ({ ...current, contactName: current.contactName || result.data!.user.name, contactEmail: current.contactEmail || result.data!.user.email, contactPhone: current.contactPhone || result.data!.user.phone || "" }));
    });
    api<Meta>("/api/meta").then((result) => {
      if (result.data) {
        setMeta(result.data);
        // Arriving from Local Pros ("list myself as a plumber"): start with that trade already chosen.
        if (trade && !editId) {
          const pro = result.data.categories.find((item) => item.slug === "local-pros");
          const sub = pro && result.data.subcategories.find((item) => item.category === pro._id && item.slug === trade);
          if (pro && sub) {
            setDraft((current) => ({ ...current, categoryId: pro._id, subCategoryId: sub._id, title: current.title || `${sub.name} in ${current.city || "your area"}` }));
            setStep(1);
          }
        }
        const ads = result.data.advertising;
        if (ads) {
          setDraft((current) => ({
            ...current,
            campaign: {
              ...current.campaign,
              durationId: ads.durations.some((item) => item.id === current.campaign.durationId) ? current.campaign.durationId : ads.durations.find((item) => item.days >= 30)?.id || ads.durations[0]?.id || "",
              promotionId: ads.plans.some((item) => item.id === current.campaign.promotionId) ? current.campaign.promotionId : [...ads.plans].sort((a, b) => a.rank - b.rank)[0]?.id || "",
            },
          }));
        }
        const options = result.data.expiry;
        const fallback = options.find((item) => item.isDefault)?.days || options[0]?.days || 180;
        // Use the admin's Default option, unless the draft already holds an offered value (or this is an edit of an existing ad).
        setDraft((current) => ({
          ...current,
          durationDays: options.some((item) => item.days === current.durationDays) || (editId && current.durationDays) ? current.durationDays : fallback,
        }));
      }
    });
    if (editId) {
      api<PublicAd>(`/api/ads/${editId}`).then((result) => {
        const ad = result.data;
        if (!ad) return;
        setDraft({
          ...empty,
          categoryId: ad.category?.id || "",
          subCategoryId: ad.subCategory?.id || "",
          title: ad.title,
          description: ad.description,
          price: String(ad.price || ""),
          priceType: (ad.priceType as Draft["priceType"]) || "fixed",
          attributes: Object.fromEntries(Object.entries(ad.attributes || {}).map(([key, value]) => [key, String(value)])),
          images: (ad.images || []).map((image) => ({ url: image.url, publicId: image.publicId || "" })),
          contactName: ad.contactName || "",
          contactEmail: ad.contactEmail || "",
          contactPhone: ad.contactPhone || "",
          showPhone: Boolean(ad.showPhone),
          locationId: ad.location?.id || "",
          city: ad.city || "",
          zip: ad.zip || "",
          lat: typeof ad.lat === "number" ? ad.lat : null,
          lng: typeof ad.lng === "number" ? ad.lng : null,
          durationDays: ad.durationDays || 180,
          campaign: ad.campaign?.ids ? { mediaType: ad.campaign.mediaType, ...ad.campaign.ids } : emptyCampaign,
          isPrivateSeller: ad.isPrivateSeller !== false,
          website: "",
        });
      });
    }
  }, [editId, router]);

  useEffect(() => {
    if (!editId) localStorage.setItem("ca_ad_draft", JSON.stringify(draft));
  }, [draft, editId]);

  function patch(partial: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...partial }));
    setErrors((list) => (list.length ? [] : list));
  }

  async function uploadFiles(files: FileList | File[]) {
    const next = [...draft.images];
    setUploading(true);
    for (const file of Array.from(files)) {
      if (next.length >= 5) break;
      const body = new FormData();
      body.set("file", file);
      const result = await api<{ url: string; publicId: string }>("/api/upload", { method: "POST", body });
      if (!result.success || !result.data) {
        toast.error(result.message);
        continue;
      }
      next.push(result.data);
    }
    setUploading(false);
    patch({ images: next });
  }

  const stepOfField = (key: string): StepKey => {
    const field = key.split(".").pop() || key;
    if (key.startsWith("attributes") || ["title", "description", "price", "priceType"].includes(field)) return "details";
    if (["categoryId", "subCategoryId"].includes(field)) return "category";
    if (field === "images") return "photos";
    if ((key.startsWith("campaign") || field === "campaign" || field === "durationDays") && ads) return "placement";
    return "contact";
  };

  /** Plain-language problems for one step, empty when the step is fine. */
  function problems(which: StepKey): string[] {
    const list: string[] = [];
    if (which === "category") {
      if (!draft.categoryId) list.push("Choose a category.");
      else if (!draft.subCategoryId) list.push("Choose the type that fits your ad best.");
    }
    if (which === "details") {
      if (draft.title.trim().length < 5) list.push("Give the ad a title of at least 5 characters.");
      if (draft.description.trim().length < 20) list.push("Describe it in at least 20 characters so buyers know what they are getting.");
      if ((draft.priceType === "fixed" || draft.priceType === "negotiable") && (draft.price === "" || Number.isNaN(Number(draft.price)))) list.push("Enter a price, or choose Free or Contact for price.");
      for (const field of fields) if (field.required && !String(draft.attributes[field.key] ?? "").trim()) list.push(`${field.label} is required for this type of ad.`);
    }
    if (which === "placement" && ads) {
      const c = draft.campaign;
      if ((c.mediaType === "site" || c.mediaType === "both") && !c.sitePlaceId) list.push("Choose a website slot.");
      if (c.mediaType !== "site" && !c.flexPlaceId) list.push(c.mediaType === "billboard" ? "Choose a billboard location." : "Choose a flex location.");
      if (c.mediaType !== "site" && c.flexPlaceId && !c.flexSizeId) list.push("Choose a size.");
      if (!c.durationId) list.push("Choose how long the ad should run.");
    }
    if (which === "contact") {
      if (draft.contactName.trim().length < 2) list.push("Enter your name.");
      if (!/^\S+@\S+\.\S+$/.test(draft.contactEmail.trim())) list.push("Enter a valid email address.");
      else if (emailIssue) list.push(emailIssue);
      if (draft.contactPhone.trim() && !normalizeIndianMobile(draft.contactPhone)) list.push("Enter a 10-digit mobile number starting with 6, 7, 8 or 9.");
      if (!draft.locationId) list.push("Choose your state and town.");
      if (draft.city.trim().length < 2 && draft.locationId) list.push("Choose your town again.");
      if (!ads && !draft.durationDays) list.push("Choose how long the ad stays live.");
    }
    return list;
  }

  /** Closest listed location to a map pin (within 150 km), so the town follows the pin. */
  function nearestLocation(lat: number, lng: number) {
    const rad = (value: number) => (value * Math.PI) / 180;
    let best: NonNullable<Meta["locations"]>[number] | null = null;
    let bestKm = 150;
    for (const item of meta?.locations || []) {
      if (typeof item.lat !== "number" || typeof item.lng !== "number") continue;
      const a = Math.sin(rad(item.lat - lat) / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(item.lat)) * Math.sin(rad(item.lng - lng) / 2) ** 2;
      const km = 6371 * 2 * Math.asin(Math.sqrt(a));
      if (km < bestKm) {
        bestKm = km;
        best = item;
      }
    }
    return best;
  }

  function go(next: number) {
    if (next > index) {
      const found = problems(current.key);
      if (found.length) {
        setErrors(found);
        return;
      }
    }
    setErrors([]);
    setStep(next);
  }

  async function submit() {
    if (!user?.emailVerified) {
      setErrors(["Verify your email before posting an ad. Check your inbox for the verification link."]);
      return;
    }
    for (const which of ["category", "details", "placement", "contact"] as StepKey[]) {
      if (at(which) < 0) continue;
      const found = problems(which);
      if (found.length) {
        setStep(at(which));
        setErrors(found);
        return;
      }
    }
    setPending(true);
    const payload = {
      ...draft,
      campaign: ads ? { mediaType: draft.campaign.mediaType, sitePlaceId: draft.campaign.sitePlaceId || undefined, flexPlaceId: draft.campaign.flexPlaceId || undefined, flexSizeId: draft.campaign.flexSizeId || undefined, durationId: draft.campaign.durationId || undefined, promotionId: draft.campaign.promotionId || undefined } : undefined,
      durationDays: quote && quote.ok ? quote.days : draft.durationDays || 180,
      isPrivateSeller: isPro ? false : draft.isPrivateSeller,
      price: draft.price === "" ? undefined : Number(draft.price),
      attributes: Object.fromEntries(Object.entries(draft.attributes).map(([key, value]) => [key, fields.find((field) => field.key === key)?.type === "number" ? Number(value) : value])),
    };
    const result = await api(editId ? `/api/ads/${editId}` : "/api/ads", { method: editId ? "PATCH" : "POST", body: JSON.stringify(payload) });
    setPending(false);
    if (!result.success) {
      const keys = Object.keys(result.errors || {});
      if (keys.length) {
        const target = Math.max(0, Math.min(...keys.map((key) => at(stepOfField(key)))));
        setStep(target);
        setErrors(Object.values(result.errors || {}).map(String));
      } else {
        setErrors([result.message]);
      }
      return;
    }
    localStorage.removeItem("ca_ad_draft");
    const live = /live/i.test(result.message);
    const adId = (result.data as { id?: string } | undefined)?.id;
    const status = (result.data as { status?: string } | undefined)?.status;
    const startAgain = () => {
      const fallbackDays = meta?.expiry.find((item) => item.isDefault)?.days || meta?.expiry[0]?.days || 180;
      setDraft({ ...empty, campaign: draft.campaign, durationDays: fallbackDays, contactName: user?.name || "", contactEmail: user?.email || "", contactPhone: user?.phone || "" });
      setStep(0);
    };
    const payNow = status === "approved" && adId;
    toast.send(payNow ? "Your ad is approved. Pay now to publish it." : live ? "Your ad is now live for everyone to see." : "Our team will review it shortly. If it needs payment we will email you as soon as it is approved, and you can pay from My Ads.", {
      title: payNow ? "Ready to pay" : live ? "Your ad is live" : "Ad submitted for approval",
      actions: [
        ...(payNow ? [{ label: "Pay and publish", primary: true, onClick: () => router.push(`/pay/${adId}`) }] : []),
        { label: "View my ads", primary: !payNow, onClick: () => router.push("/account") },
        { label: "Post another ad", onClick: startAgain },
        { label: "Go to home", onClick: () => router.push("/") },
      ],
      onClose: () => router.push("/account"),
    });
  }

  if (!meta || !user) return <AdLoader label="Opening the ad form" />;

  const where = chosen ? `${chosen.city}, ${chosen.state}` : draft.city;
  const sub = subs.find((item) => item._id === draft.subCategoryId);
  const category = meta.categories.find((item) => item._id === draft.categoryId);
  const price = draft.price === "" && (draft.priceType === "fixed" || draft.priceType === "negotiable") ? "Price not set" : priceLabel(Number(draft.price || 0), draft.priceType);

  return (
    <div className="mx-auto grid max-w-5xl gap-5 px-4 py-5 lg:grid-cols-[1fr_280px]">
      <div ref={topRef} className="scroll-mt-24 rounded-2xl border bg-card p-4 shadow-soft sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="font-display text-xl font-bold sm:text-2xl">{editId ? "Edit your ad" : "Post a free ad"}</h1>
          <Link href="/" className="inline-flex items-center rounded-lg border px-3.5 py-2 text-sm font-medium hover:bg-muted">Cancel</Link>
        </div>

        {!user.emailVerified && <p className="mb-4 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">Verify your email before this ad can be submitted. <a className="font-medium underline" href="/verify-email">Resend verification</a></p>}

        <ol className="mb-6 flex" aria-label="Progress">
          {steps.map((item, i) => {
            const done = i < index;
            const now = i === index;
            const last = i === steps.length - 1;
            return (
              <li key={item.key} className={last ? "shrink-0" : "min-w-0 flex-1"}>
                <button type="button" disabled={i > index} onClick={() => i < index && go(i)} aria-current={now ? "step" : undefined} className="group flex w-full items-center text-left disabled:cursor-default">
                  <span className="relative grid h-8 w-8 shrink-0 place-items-center">
                    {now && <span aria-hidden className="absolute inset-0 rounded-full bg-primary/25 motion-safe:animate-ping [animation-duration:2s]" />}
                    <span className={`relative grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition-all duration-500 ${done ? "scale-100 bg-primary text-primary-foreground group-hover:bg-primary/80" : now ? "scale-110 bg-primary text-primary-foreground shadow-md shadow-primary/30" : "border-2 bg-card text-muted-foreground"}`}>
                      {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                    </span>
                  </span>
                  {!last && (
                    <span aria-hidden className="relative mx-2 h-1 min-w-4 flex-1 overflow-hidden rounded-full bg-muted">
                      <span className={`absolute inset-0 origin-left rounded-full bg-primary transition-transform duration-700 ease-out ${done ? "scale-x-100" : now ? "scale-x-[0.18]" : "scale-x-0"}`} />
                      {now && <span className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-r from-transparent via-white/60 to-transparent motion-safe:animate-[stepshine_1.8s_ease-in-out_infinite]" />}
                    </span>
                  )}
                </button>
                <span className={`mt-1.5 block truncate pr-2 text-xs sm:text-sm ${now ? "font-semibold text-foreground" : done ? "font-medium text-primary" : "text-muted-foreground"} max-sm:hidden`}>{item.label}</span>
              </li>
            );
          })}
        </ol>
        <p className="-mt-3 mb-4 text-sm font-semibold sm:hidden">Step {index + 1} of {steps.length}: {current.label}</p>

        <p className="mb-4 text-sm text-muted-foreground">{current.hint}</p>

        <div>
          {current.key === "category" && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Category" required>
                  <Dropdown tall aria-label="Category" placeholder="Select a category" value={draft.categoryId} onChange={(event) => patch({ categoryId: event.target.value, subCategoryId: "" })}>
                    <option value="">Select a category</option>
                    {meta.categories.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
                  </Dropdown>
                </Field>
                <Field label="Type" required>
                  <Dropdown tall searchable={subs.length > 8} aria-label="Type" disabled={!draft.categoryId} placeholder={draft.categoryId ? "Select a type" : "Choose a category first"} value={draft.subCategoryId} onChange={(event) => patch({ subCategoryId: event.target.value })}>
                    <option value="">Select a type</option>
                    {subs.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}
                  </Dropdown>
                </Field>
              </div>
              {proCategory && !isPro && (
                <p className="rounded-lg bg-muted px-3 py-2.5 text-sm text-muted-foreground">Offering a skill, such as plumbing, electrical work or driving? <button type="button" className="font-medium text-primary underline" onClick={() => patch({ categoryId: proCategory._id, subCategoryId: "" })}>List yourself under Local Pros</button>. It is free.</p>
              )}
              {isPro && <p className="rounded-lg bg-muted px-3 py-2.5 text-sm text-muted-foreground">Local Pro listings are free. People nearby can call or WhatsApp you directly.</p>}
            </div>
          )}

          {current.key === "details" && (
            <div className="space-y-4">
              <Field label="Title" required hint={`${draft.title.trim().length} characters. Include the brand, model or service.`}>
                <input value={draft.title} onChange={(event) => patch({ title: event.target.value })} placeholder="For example: 2 BHK flat near the bus stand" className={inputClass} />
              </Field>
              <Field label="Description" required hint={`${draft.description.trim().length} characters, at least 20. Mention condition, age and what is included.`}>
                <textarea value={draft.description} onChange={(event) => patch({ description: event.target.value })} placeholder="Describe what you are offering" className={`${inputClass} min-h-32 py-2.5`} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Price type" required>
                  <Dropdown tall aria-label="Price type" value={draft.priceType} onChange={(event) => patch({ priceType: event.target.value as Draft["priceType"] })}>
                    <option value="fixed">Fixed price</option>
                    <option value="negotiable">Negotiable</option>
                    <option value="free">Free</option>
                    <option value="contact">Contact for price</option>
                  </Dropdown>
                </Field>
                {draft.priceType !== "free" && draft.priceType !== "contact" && (
                  <Field label="Price" required>
                    <span className="relative block">
                      <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">₹</span>
                      <input value={draft.price} inputMode="decimal" onChange={(event) => patch({ price: event.target.value.replace(/[^0-9.]/g, "") })} placeholder="0" className={`${inputClass} pl-7`} />
                    </span>
                  </Field>
                )}
              </div>
              {fields.length > 0 && (
                <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
                  {fields.map((field) => field.key === "year" && field.type === "number" ? (
                    <Field key={field.key} label={field.label} required={field.required}>
                      <Dropdown tall searchable searchPlaceholder="Type a year, e.g. 2019" aria-label={field.label} placeholder="Select or type a year" value={draft.attributes[field.key] || ""} onChange={(event) => patch({ attributes: { ...draft.attributes, [field.key]: event.target.value } })}>
                        <option value="">Select or type a year</option>
                        {Array.from({ length: new Date().getFullYear() + 1 - 1950 + 1 }, (_, i) => String(new Date().getFullYear() + 1 - i)).map((year) => <option key={year}>{year}</option>)}
                      </Dropdown>
                    </Field>
                  ) : field.type === "select" ? (
                    <Field key={field.key} label={field.label} required={field.required}>
                      <Dropdown tall aria-label={field.label} placeholder="Select" value={draft.attributes[field.key] || ""} onChange={(event) => patch({ attributes: { ...draft.attributes, [field.key]: event.target.value } })}>
                        <option value="">Select</option>
                        {(field.options || []).map((option) => <option key={option}>{option}</option>)}
                      </Dropdown>
                    </Field>
                  ) : (
                    <Field key={field.key} label={field.label} required={field.required}>
                      <input value={draft.attributes[field.key] || ""} inputMode={field.type === "number" ? "numeric" : undefined} onChange={(event) => patch({ attributes: { ...draft.attributes, [field.key]: event.target.value } })} className={inputClass} />
                    </Field>
                  ))}
                </div>
              )}
            </div>
          )}

          {current.key === "photos" && (
            <div>
              <label className="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border border-dashed px-4 py-8 text-center transition hover:border-primary hover:bg-muted/50" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); uploadFiles(event.dataTransfer.files); }}>
                {uploading ? <RingSpinner className="h-6 w-6 text-primary" /> : <ImagePlus className="h-6 w-6 text-muted-foreground" />}
                <span className="text-sm font-medium">{uploading ? "Uploading…" : "Add photos"}</span>
                <span className="text-xs text-muted-foreground">Click to browse or drop files here. JPG, PNG or WebP, up to 5 photos of 5 MB each.</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(event) => event.target.files && uploadFiles(event.target.files)} />
              </label>
              {draft.images.length > 0 && (
                <ul className="mt-4 grid grid-cols-2 items-start gap-3 sm:grid-cols-3">
                  {draft.images.map((image, i) => (
                    <li key={image.url} className="overflow-hidden rounded-lg border">
                      <div className="relative bg-muted">
                        <img src={image.url} alt="" className="aspect-[4/3] w-full object-contain" />
                        {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">Cover photo</span>}
                      </div>
                      <div className="flex flex-wrap justify-between gap-x-2 gap-y-1 p-2 text-xs">
                        {i > 0 ? <button type="button" className="text-primary hover:underline" onClick={() => patch({ images: [image, ...draft.images.filter((_, n) => n !== i)] })}>Make cover</button> : <span />}
                        <button type="button" className="inline-flex items-center gap-1 text-danger hover:underline" onClick={() => patch({ images: draft.images.filter((_, n) => n !== i) })}><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-muted-foreground">Photos are optional, but ads without them are opened far less often. Use your own pictures.</p>
            </div>
          )}

          {current.key === "placement" && ads && <PlacementStep masters={ads} value={draft.campaign} onChange={(partial) => patch({ campaign: { ...draft.campaign, ...partial } })} quote={quote} />}

          {current.key === "contact" && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Your name" required><input value={draft.contactName} autoComplete="name" onChange={(event) => patch({ contactName: event.target.value })} className={inputClass} /></Field>
                <Field label="Phone number"><input value={draft.contactPhone} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" maxLength={16} onChange={(event) => { setPhoneIssue(""); patch({ contactPhone: event.target.value.replace(/[^0-9+\s-]/g, "") }); }} onBlur={() => setPhoneIssue(draft.contactPhone.trim() && !normalizeIndianMobile(draft.contactPhone) ? "Enter a 10-digit mobile number starting with 6, 7, 8 or 9." : "")} className={inputClass} />{phoneIssue && <p className="mt-1 text-xs text-red-600">{phoneIssue}</p>}</Field>
              </div>
              <Field label="Email" required hint="We use this to send you updates about your ad.">
                <input value={draft.contactEmail} type="email" autoComplete="email" onChange={(event) => { setEmailIssue(""); patch({ contactEmail: event.target.value }); }} onBlur={async () => { const value = draft.contactEmail.trim(); if (!/^\S+@\S+\.\S+$/.test(value)) return; const result = await api("/api/auth/check-email", { method: "POST", body: JSON.stringify({ email: value }) }); setEmailIssue(result.success ? "" : result.errors?.email || result.message); }} className={inputClass} />{emailIssue && <p className="mt-1 text-xs text-red-600">{emailIssue}</p>}
              </Field>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[hsl(var(--primary))]" checked={draft.showPhone} onChange={(event) => patch({ showPhone: event.target.checked })} /> Show my phone number on the ad so buyers can call</label>

              <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">
                <Field label="State" required>
                  <Dropdown tall searchable={states.length > 8} aria-label="State" placeholder="Select a state" value={stateName} onChange={(event) => { setStateName(event.target.value); patch({ locationId: "", city: "", zip: "" }); }}>
                    <option value="">Select a state</option>
                    {states.map((item) => <option key={item}>{item}</option>)}
                  </Dropdown>
                </Field>
                <Field label="Town or city" required>
                  <Dropdown tall searchable={towns.length > 8} aria-label="Town or city" disabled={!stateName} placeholder={stateName ? "Select a town" : "Choose a state first"} value={draft.locationId} onChange={(event) => {
                    const location = meta.locations.find((item) => item._id === event.target.value);
                    patch({ locationId: event.target.value, city: location?.city || "", zip: location?.zip || draft.zip });
                  }}>
                    <option value="">Select a town</option>
                    {towns.map((item) => <option key={item._id} value={item._id}>{item.city}</option>)}
                  </Dropdown>
                </Field>
                <Field label="PIN code"><input value={draft.zip} inputMode="numeric" maxLength={10} onChange={(event) => patch({ zip: event.target.value })} className={inputClass} /></Field>
                {!ads && (
                  <Field label="Ad stays live for" required>
                    <Dropdown tall aria-label="Ad stays live for" value={draft.durationDays} onChange={(event) => patch({ durationDays: Number(event.target.value) })}>
                      {(() => {
                        const options = meta.expiry.length ? meta.expiry : [{ label: "6 months", days: 180 }];
                        const extra = draft.durationDays && !options.some((option) => option.days === draft.durationDays) ? [{ label: `${draft.durationDays} days`, days: draft.durationDays }] : [];
                        return [...options, ...extra].map((option) => <option key={option.days} value={option.days}>{option.label}</option>);
                      })()}
                    </Dropdown>
                  </Field>
                )}
                {!isPro && (
                  <Field label="You are">
                    <Dropdown tall aria-label="You are" value={draft.isPrivateSeller ? "private" : "business"} onChange={(event) => patch({ isPrivateSeller: event.target.value === "private" })}>
                      <option value="private">A private seller</option>
                      <option value="business">A business or dealer</option>
                    </Dropdown>
                  </Field>
                )}
              </div>

              <div>
                <button type="button" onClick={() => setShowMap((value) => !value)} className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"><MapPin className="h-4 w-4" /> {showMap ? "Hide the map" : "Mark the exact spot on a map (optional)"}</button>
                {showMap && (
                  <div className="mt-3">
                    <MapPicker
                      value={draft.lat !== null && draft.lng !== null ? { lat: draft.lat, lng: draft.lng } : null}
                      center={{ lat: chosen?.lat || 11.9416, lng: chosen?.lng || 79.8083 }}
                      onChange={(point) => {
                        if (!point) {
                          patch({ lat: null, lng: null });
                          return;
                        }
                        // pick the closest listed town for the pin and fill the PIN code from it (refined below once the address is known)
                        const near = nearestLocation(point.lat, point.lng);
                        patch({ lat: point.lat, lng: point.lng, ...(near ? { locationId: near._id, city: near.city, zip: near.zip || "" } : {}) });
                      }}
                      onPlace={(place) => patch({ city: place.city || draft.city, zip: place.zip || draft.zip })}
                    />
                  </div>
                )}
              </div>
              <input value={draft.website} onChange={(event) => patch({ website: event.target.value })} tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
            </div>
          )}

          {current.key === "review" && (
            <div className="space-y-4 text-sm">
              <dl className="divide-y rounded-lg border">
                {[
                  { key: "category" as StepKey, label: "Category", value: `${category?.name || "Not chosen"}${sub ? ` / ${sub.name}` : ""}` },
                  { key: "details" as StepKey, label: "Title", value: draft.title || "No title yet" },
                  { key: "details" as StepKey, label: "Price", value: price },
                  { key: "details" as StepKey, label: "Description", value: draft.description || "No description yet" },
                  { key: "photos" as StepKey, label: "Photos", value: `${draft.images.length} added` },
                  { key: "contact" as StepKey, label: "Contact", value: [draft.contactName, draft.contactPhone, draft.contactEmail].filter(Boolean).join(", ") || "Not set" },
                  { key: "contact" as StepKey, label: "Location", value: `${where || "Not set"}${draft.zip ? ` ${draft.zip}` : ""}${draft.lat !== null ? " (map pin set)" : ""}` },
                  ...(!ads ? [{ key: "contact" as StepKey, label: "Stays live", value: meta.expiry.find((item) => item.days === draft.durationDays)?.label || `${draft.durationDays} days` }] : []),
                ].map((row) => (
                  <div key={row.label} className="grid gap-1 px-3 py-2.5 sm:grid-cols-[110px_1fr_auto] sm:gap-3">
                    <dt className="text-muted-foreground">{row.label}</dt>
                    <dd className="min-w-0 whitespace-pre-wrap break-words">{row.value}</dd>
                    <button type="button" onClick={() => setStep(at(row.key))} className="justify-self-start text-primary hover:underline sm:justify-self-end">Edit</button>
                  </div>
                ))}
              </dl>
              {draft.images.length > 0 && <div className="flex gap-2 overflow-x-auto">{draft.images.map((image) => <img key={image.url} src={image.url} alt="" className="h-16 w-20 shrink-0 rounded-md border object-cover" />)}</div>}
              {ads && quote && (
                <div className="space-y-2 rounded-lg border p-3">
                  <p className="font-medium">Promotion: {MEDIA_LABEL[draft.campaign.mediaType]}</p>
                  <QuoteCard quote={quote} compact />
                  <p className="text-xs text-muted-foreground">After you submit, our team reviews your ad. Once it is approved you pay {quote.ok && quote.total > 0 ? money(quote.total) : "nothing"} and it goes live.</p>
                </div>
              )}
              {!ads && <p className="text-xs text-muted-foreground">Posting is free. Your ad goes live after a quick review by our team.</p>}
            </div>
          )}
        </div>

        {errors.length > 0 && (
          <div role="alert" className="mt-4 flex gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <ul className="space-y-0.5">{errors.map((message) => <li key={message}>{message}</li>)}</ul>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between border-t pt-4">
          <button type="button" className="inline-flex items-center gap-1 rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-40" disabled={index === 0} onClick={() => go(index - 1)}><ChevronLeft className="h-4 w-4" /> Back</button>
          {index < steps.length - 1 ? (
            <button type="button" className="inline-flex items-center gap-1 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90" onClick={() => go(index + 1)}>Continue <ChevronRight className="h-4 w-4" /></button>
          ) : (
            <button type="button" disabled={pending} className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60" onClick={submit}>{pending && <RingSpinner className="h-4 w-4" />}{pending ? "Submitting…" : editId ? "Save changes" : "Submit ad"}</button>
          )}
        </div>
      </div>

      <aside className="h-fit space-y-4 lg:sticky lg:top-24">
        <div className="rounded-2xl border bg-card p-4 shadow-soft">
          <p className="text-sm font-semibold">Preview</p>
          <div className="mt-3 overflow-hidden rounded-lg bg-muted">
            {draft.images[0] ? <img src={draft.images[0].url} alt="" className="aspect-[16/10] w-full object-cover" /> : <div className="grid aspect-[16/10] place-items-center px-4 text-center text-xs text-muted-foreground">Your first photo appears here</div>}
          </div>
          <p className="mt-3 font-semibold text-primary">{price}</p>
          <p className="text-sm font-medium">{draft.title || "Your title"}</p>
          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" /> {where || "Location"}</p>
          {ads && quote && quote.ok && <div className="mt-3 rounded-lg border p-2.5 text-sm"><p className="text-xs text-muted-foreground">Promotion cost</p><p className="font-display text-xl font-bold">{quote.total === 0 ? "Free" : money(quote.total)}</p><p className="text-xs text-muted-foreground">{MEDIA_LABEL[draft.campaign.mediaType]}, {quote.days} days{quote.snapshot.planName ? `, ${quote.snapshot.planName}` : ""}</p></div>}
        </div>
        <div className="rounded-2xl border bg-card p-4 text-sm shadow-soft">
          <p className="font-semibold">Tips for a good ad</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-muted-foreground">
            <li>Use a clear title with brand or model.</li>
            <li>Be honest about condition and faults.</li>
            <li>Add at least 3 photos in daylight.</li>
            <li>Choose the town where buyers will collect.</li>
          </ul>
        </div>
      </aside>
    </div>
  );
}
