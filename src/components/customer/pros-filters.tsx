"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Dropdown } from "@/components/shared/dropdown";
import { AVAILABILITY, CHARGES } from "@/lib/trades";
import type { Pro } from "@/components/customer/pros-directory";

export type ProFilters = { experience: string; charges: string; availability: string; rating: string; budget: string; sort: string };
export const NO_FILTERS: ProFilters = { experience: "", charges: "", availability: "", rating: "", budget: "", sort: "" };

const EXPERIENCE = [["1", "1+ years"], ["3", "3+ years"], ["5", "5+ years"], ["10", "10+ years"], ["15", "15+ years"]];
const RATING = [["3", "3 stars & up"], ["4", "4 stars & up"], ["4.5", "4.5 stars & up"]];
const BUDGET = [["300", "Up to ₹300"], ["500", "Up to ₹500"], ["1000", "Up to ₹1,000"], ["2000", "Up to ₹2,000"]];

/** Filters and sorts the loaded pros. Everything runs in the browser, so results change instantly. */
export function applyFilters(items: Pro[], filters: ProFilters, near: boolean) {
  const years = (pro: Pro) => Number(pro.attributes?.experience) || 0;
  const rate = (pro: Pro) => (pro.ratingCount ? pro.ratingAvg || 0 : 0);
  const fixed = (pro: Pro) => (pro.priceType === "contact" || !pro.price ? null : pro.price);
  let out = items.filter((pro) => {
    if (filters.experience && years(pro) < Number(filters.experience)) return false;
    if (filters.charges && String(pro.attributes?.charges || "") !== filters.charges) return false;
    if (filters.availability && String(pro.attributes?.availability || "") !== filters.availability) return false;
    if (filters.rating && rate(pro) < Number(filters.rating)) return false;
    if (filters.budget) { const price = fixed(pro); if (price === null || price > Number(filters.budget)) return false; }
    return true;
  });
  const by: Record<string, (a: Pro, b: Pro) => number> = {
    rating: (a, b) => rate(b) - rate(a) || (b.ratingCount || 0) - (a.ratingCount || 0),
    experience: (a, b) => years(b) - years(a),
    price: (a, b) => (fixed(a) ?? Infinity) - (fixed(b) ?? Infinity),
    nearest: (a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999),
  };
  if (filters.sort && by[filters.sort] && (filters.sort !== "nearest" || near)) out = [...out].sort(by[filters.sort]);
  return out;
}

export const activeCount = (filters: ProFilters) => [filters.experience, filters.charges, filters.availability, filters.rating, filters.budget].filter(Boolean).length;

function Field({ label, value, onChange, options, any }: { label: string; value: string; onChange: (value: string) => void; options: string[][]; any: string }) {
  return (
    <div className="min-w-0">
      <span className="mb-1 block text-xs font-medium text-muted-foreground">{label}</span>
      <Dropdown aria-label={label} placeholder={any} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{any}</option>
        {options.map(([key, text]) => <option key={key} value={key}>{text}</option>)}
      </Dropdown>
    </div>
  );
}

export function ProFilterBar({ filters, onChange, near, shown, total }: { filters: ProFilters; onChange: (next: ProFilters) => void; near: boolean; shown: number; total: number }) {
  const [open, setOpen] = useState(false);
  const count = activeCount(filters);
  const set = (key: keyof ProFilters) => (value: string) => onChange({ ...filters, [key]: value });
  const chips: [keyof ProFilters, string][] = [];
  const text = (list: string[][], value: string) => list.find(([key]) => key === value)?.[1] || value;
  if (filters.experience) chips.push(["experience", text(EXPERIENCE, filters.experience)]);
  if (filters.charges) chips.push(["charges", filters.charges]);
  if (filters.availability) chips.push(["availability", filters.availability]);
  if (filters.rating) chips.push(["rating", text(RATING, filters.rating)]);
  if (filters.budget) chips.push(["budget", text(BUDGET, filters.budget)]);
  return (
    <div className="mb-4 rounded-xl border bg-card">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:px-4">
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-semibold hover:border-primary lg:hidden">
          <SlidersHorizontal className="h-4 w-4" /> Filters{count > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] text-primary-foreground">{count}</span>}
        </button>
        <span className="hidden items-center gap-2 text-sm font-semibold lg:inline-flex"><SlidersHorizontal className="h-4 w-4" /> Filter results</span>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden text-sm text-muted-foreground sm:inline">Sort by</span>
          <div className="w-44"><Dropdown aria-label="Sort by" placeholder="Best match" value={filters.sort} onChange={(event) => set("sort")(event.target.value)}>
            <option value="">Best match</option>
            {near && <option value="nearest">Nearest first</option>}
            <option value="rating">Top rated</option>
            <option value="experience">Most experienced</option>
            <option value="price">Price: low to high</option>
          </Dropdown></div>
        </div>
      </div>
      <div className={`${open ? "grid" : "hidden"} grid-cols-2 gap-3 border-t px-3 py-3 sm:px-4 lg:grid lg:grid-cols-5`}>
        <Field label="Experience" value={filters.experience} onChange={set("experience")} options={EXPERIENCE} any="Any experience" />
        <Field label="How they charge" value={filters.charges} onChange={set("charges")} options={CHARGES.map((item) => [item, item])} any="Any" />
        <Field label="Availability" value={filters.availability} onChange={set("availability")} options={AVAILABILITY.map((item) => [item, item])} any="Any time" />
        <Field label="Rating" value={filters.rating} onChange={set("rating")} options={RATING} any="Any rating" />
        <Field label="Budget" value={filters.budget} onChange={set("budget")} options={BUDGET} any="Any budget" />
      </div>
      {count > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t px-3 py-2.5 sm:px-4">
          <span className="text-xs text-muted-foreground">Showing {shown} of {total}:</span>
          {chips.map(([key, label]) => (
            <button key={key} type="button" onClick={() => set(key)("")} className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary hover:bg-primary/15">{label}<X className="h-3 w-3" /></button>
          ))}
          <button type="button" onClick={() => onChange({ ...NO_FILTERS, sort: filters.sort })} className="ml-auto text-xs font-semibold text-primary hover:underline">Clear all filters</button>
        </div>
      )}
      {filters.budget && <p className="border-t px-3 py-2 text-xs text-muted-foreground sm:px-4">Budget shows pros with a fixed price. Pros who give a quote after inspection are hidden.</p>}
    </div>
  );
}
