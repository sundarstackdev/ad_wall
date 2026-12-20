"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Eye, MapPin } from "lucide-react";
import { priceLabel, sized } from "@/lib/client";
import type { PublicAd } from "@/types";

const price = (ad: PublicAd) => (ad.priceType === "contact" ? "Price on request" : priceLabel(ad.price, ad.priceType));
const place = (ad: PublicAd) => (ad.location ? `${ad.location.city}, ${ad.location.state}` : ad.city);

/** Big outlined rank number. */
function Rank({ value, className }: { value: number; className: string }) {
  return <span aria-hidden className={`font-display font-extrabold leading-none text-transparent ${className}`}>{value}</span>;
}

/**
 * The most viewed ads as a chart: a ranked list with a view-count bar, and a large preview
 * that shows whichever rank the visitor is pointing at.
 */
export function MostViewed({ ads }: { ads: PublicAd[] }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const list = ads.slice(0, 6);
  const top = Math.max(1, ...list.map((ad) => ad.views || 0));
  const shown = list[active] || list[0];
  if (!shown) return null;

  return (
    <section className="mx-auto mt-10 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight [text-wrap:balance] sm:text-3xl">What people are looking at</h2>
            <p className="text-sm text-muted-foreground">Ranked by how many times each ad was viewed.</p>
          </div>
          <Link href="/search" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:gap-2">View all <ArrowUpRight className="h-4 w-4" /></Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
          <Link href={`/ad/${shown.slug}`} className="group relative block h-60 overflow-hidden rounded-3xl bg-slate-900 text-white sm:h-72 lg:h-auto">
            <AnimatePresence initial={false}>
              <motion.div key={shown.id} initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at 100% 50%)" }} animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at 100% 50%)" }} exit={{ opacity: 0.99 }} transition={{ duration: 0.7, ease: [0.65, 0, 0.35, 1] }} className="absolute inset-0">
                {shown.images?.[0]?.url ? <img src={sized(shown.images[0].url, 900)} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" /> : <span className="bg-aurora absolute inset-0" />}
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-4 sm:p-5">
                  <Rank value={active + 1} className="text-7xl [-webkit-text-stroke:2px_#fff]" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-lg font-extrabold leading-tight sm:text-xl">{shown.title}</span>
                    <span className="mt-1 block text-sm font-bold text-[#ffa45c]">{price(shown)}</span>
                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-slate-900">View ad <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                  </span>
                </span>
              </motion.div>
            </AnimatePresence>
          </Link>

          <ol className="flex flex-col divide-y divide-border">
            {list.map((ad, index) => {
              const on = index === active;
              return (
                <li key={ad.id} className={`flex-1 ${index === 0 ? "hidden lg:block" : ""}`}>
                  <Link href={`/ad/${ad.slug}`} onPointerEnter={(event) => { if (event.pointerType === "mouse") setActive(index); }} onFocus={() => setActive(index)} className={`group flex h-full items-center gap-3 rounded-xl px-2 py-2 transition-colors sm:px-3 ${on ? "lg:bg-primary/[0.07]" : ""}`}>
                    <Rank value={index + 1} className={`w-7 shrink-0 text-center text-3xl transition ${on ? "[-webkit-text-stroke:1.5px_#e8620c] lg:!text-[#e8620c]" : "[-webkit-text-stroke:1.5px_hsl(var(--muted-foreground)/0.7)]"}`} />
                    <span className="h-12 w-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {ad.images?.[0]?.url && <img src={sized(ad.images[0].url, 240)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold leading-snug">{ad.title}</span>
                      {/* from sm up, price, place and the view bar share one line; on phones the bar gets its own */}
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground sm:flex-nowrap">
                        <span className="shrink-0 font-semibold text-primary">{price(ad)}</span>
                        {place(ad) && <span className="hidden shrink-0 items-center gap-1 sm:inline-flex"><MapPin className="h-3 w-3" /> {place(ad)}</span>}
                        {/* the track is what gets watched: a fill scaled to nothing has no area to scroll into view */}
                        <motion.span initial={reduce ? false : "empty"} whileInView="full" viewport={{ once: true }} className="order-last h-2 basis-[calc(100%-3.25rem)] overflow-hidden rounded-full bg-slate-200 dark:bg-white/15 sm:order-none sm:h-1.5 sm:min-w-6 sm:flex-1 sm:basis-0">
                          <motion.span variants={{ empty: { scaleX: 0 }, full: { scaleX: 1 } }} transition={{ duration: 0.9, delay: index * 0.08, ease: [0.2, 0.8, 0.2, 1] }} style={{ width: `${Math.max(4, ((ad.views || 0) / top) * 100)}%` }} className="block h-full origin-left rounded-full bg-gradient-to-r from-primary to-[#f7791e]" />
                        </motion.span>
                        <span className="order-last w-10 shrink-0 text-right font-bold tabular-nums text-foreground sm:hidden">{Math.round(((ad.views || 0) / top) * 100)}%</span>
                        <span className="ml-auto inline-flex w-11 shrink-0 items-center justify-end gap-1 font-semibold tabular-nums sm:ml-0"><Eye className="h-3 w-3" /> {ad.views || 0}</span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
