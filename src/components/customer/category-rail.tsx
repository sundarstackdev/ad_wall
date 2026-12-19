"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, ImageOff, MapPin } from "lucide-react";
import { priceLabel, sized } from "@/lib/client";
import type { PublicAd } from "@/types";

const PAGE = 4;
const price = (ad: PublicAd) => (ad.priceType === "contact" ? "Price on request" : priceLabel(ad.price, ad.priceType));
const arrow = "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm transition hover:scale-110 active:scale-95";

/** The selected category's ads: a large preview, and the others as photo cards under their own heading. */
export function CategoryRail({ ads, categoryName }: { ads: PublicAd[]; categoryName: string }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  if (!ads.length) return null;
  const current = index % ads.length;
  const ad = ads[current];
  const place = ad.location?.city || ad.city || "Pondy";
  const first = Math.floor(current / PAGE) * PAGE;
  const many = ads.length > 1;
  const image = ad.images?.[0]?.url;

  return (
    <section className={`mb-8 grid overflow-hidden rounded-3xl border bg-card shadow-soft ${many ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]" : "md:w-fit"}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={ad.id} initial={reduce ? false : { opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="flex flex-col gap-4 p-3 sm:flex-row sm:items-center">
          <Link href={`/ad/${ad.slug}`} className="group block shrink-0 overflow-hidden rounded-2xl bg-muted sm:w-56">
            {image ? <img src={sized(image, 560)} alt="" loading="lazy" decoding="async" className="h-48 w-full object-cover transition duration-500 group-hover:scale-105" /> : <span className="grid h-48 place-items-center text-muted-foreground"><ImageOff className="h-7 w-7" /></span>}
          </Link>
          <div className="min-w-0 flex-1 sm:pr-3">
            <p className="text-xs font-semibold text-accent">Now showing</p>
            <h2 className="mt-1 text-xl font-bold leading-snug">{ad.title}</h2>
            <p className="mt-1 text-lg font-extrabold text-primary">{price(ad)}</p>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" /> {place}{ad.subCategory?.name ? ` · ${ad.subCategory.name}` : ""}</p>
            <Link href={`/ad/${ad.slug}`} className="mt-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7791e] to-[#dc4f06] px-4 py-2 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5">View this ad <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </motion.div>
      </AnimatePresence>

      {many && (
        <div className="flex min-w-0 flex-col border-t bg-muted/50 p-4 lg:border-l lg:border-t-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-display text-lg font-extrabold leading-tight">More ads in {categoryName}</h3>
              <p className="text-xs text-muted-foreground">Pick one to preview it · {current + 1} of {ads.length}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous ad" className={arrow} onClick={() => setIndex((current - 1 + ads.length) % ads.length)}><ChevronLeft className="h-4 w-4" /></button>
              <button type="button" aria-label="Next ad" className={arrow} onClick={() => setIndex((current + 1) % ads.length)}><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
          {/* the cards share the width equally, so there is never a blank space beside them */}
          <ul className="no-scrollbar flex flex-1 gap-2.5 overflow-x-auto p-0.5">
            {ads.slice(first, first + PAGE).map((item, offset) => {
              const on = first + offset === current;
              const thumb = item.images?.[0]?.url;
              return (
                <motion.li key={item.id} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: offset * 0.06 }} className="min-w-[9rem] flex-1 basis-0">
                  <button type="button" aria-current={on} onClick={() => setIndex(first + offset)} className={`group flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 bg-card text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-md ${on ? "border-primary shadow-md" : "border-transparent"}`}>
                    <span className="block h-24 w-full overflow-hidden bg-muted">
                      {thumb ? <img src={sized(thumb, 360)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /> : <span className="grid h-full place-items-center text-muted-foreground"><ImageOff className="h-5 w-5" /></span>}
                    </span>
                    <span className="block p-2">
                      <span className="block text-[13px] font-semibold leading-tight">{item.title}</span>
                      <span className="mt-1 block text-xs font-bold text-primary">{price(item)}</span>
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
