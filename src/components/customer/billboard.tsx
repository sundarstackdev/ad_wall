"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Eye, MapPin, Sparkles } from "lucide-react";
import { priceLabel, sized } from "@/lib/client";
import { PAID_ADS } from "@/lib/features";
import { tierOf } from "@/lib/tiers";
import type { PublicAd } from "@/types";

const DURATION = 5500;

/** Auto-rotating spotlight of the most viewed ads (or promoted ones when paid ads are on). */
export function Billboard({ ads }: { ads: PublicAd[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const count = ads.length;

  const go = useCallback((step: number) => {
    setDir(step);
    setIndex((value) => (value + step + count) % count);
  }, [count]);

  useEffect(() => {
    if (reduce || paused || count < 2) return;
    const timer = setTimeout(() => go(1), DURATION);
    return () => clearTimeout(timer);
  }, [index, paused, reduce, count, go]);

  if (!count) return null;
  const ad = ads[index];
  const image = ad.images?.[0]?.url;
  const place = ad.location ? `${ad.location.city}, ${ad.location.state}` : ad.city;

  const badge = PAID_ADS ? tierOf(ad.promoRank)?.name || "Promoted" : "Most viewed";
  const wipe = dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
  const arrow = "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-300 bg-white text-slate-900 transition hover:bg-slate-900 hover:text-white active:scale-90";

  // a shop window: the photo, its price ticket underneath, then the other ads waiting their turn
  return (
    <div
      className="brand-band relative isolate overflow-hidden rounded-[2rem] border p-2.5 text-foreground shadow-[0_30px_60px_-35px_rgba(30,41,59,0.45)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${badge} ads`}
    >
      {/* slow light behind the glass, and a highlight that travels round the rim */}
      <span aria-hidden className="spot-glow spot-glow-warm" />
      <span aria-hidden className="spot-glow spot-glow-cool" />
      <span aria-hidden className="auth-edge spot-edge" />

      <div className="relative h-[17rem] overflow-hidden rounded-[1.5rem] bg-slate-900 text-white sm:h-[20rem]">
        <AnimatePresence initial={false}>
          <motion.div
            key={ad.id}
            initial={reduce ? { opacity: 0 } : { clipPath: wipe }}
            animate={reduce ? { opacity: 1 } : { clipPath: "inset(0 0 0 0%)" }}
            exit={{ opacity: 0.99 }}
            transition={{ duration: 0.75, ease: [0.76, 0, 0.18, 1] }}
            drag={count > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 60) go(info.offset.x < 0 ? 1 : -1); }}
            className="absolute inset-0"
          >
            {image ? (
              <img src={sized(image, 1100)} alt="" draggable={false} className="kenburns absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="bg-aurora absolute inset-0" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
            <Link href={`/ad/${ad.slug}`} tabIndex={-1} aria-hidden draggable={false} className="absolute inset-0" />
            <motion.h2 initial={reduce ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.5 }} className="pointer-events-none absolute inset-x-0 bottom-0 p-4 font-display text-xl font-extrabold leading-tight sm:p-5 sm:text-[2rem]">
              {ad.title}
            </motion.h2>
          </motion.div>
        </AnimatePresence>
        <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-lg ${(PAID_ADS && tierOf(ad.promoRank)?.badge) || "bg-white text-slate-900"}`}>
          <Sparkles className="h-3.5 w-3.5 text-orange-500" /> {badge}
        </span>
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold tabular-nums backdrop-blur">
          <Eye className="h-3.5 w-3.5" /> {ad.views || 0} views
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-2 py-3">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={ad.id} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="min-w-0">
            <p className="font-display text-2xl font-extrabold leading-none text-[#c2500a] dark:text-[#ffa45c]">{priceLabel(ad.price, ad.priceType) === "Contact" ? "Price on request" : priceLabel(ad.price, ad.priceType)}</p>
            {place && <p className="mt-1.5 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" /> {place}</p>}
          </motion.div>
        </AnimatePresence>
        <Link href={`/ad/${ad.slug}`} className="btn-shine inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7791e] to-[#dc4f06] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-600/30 transition hover:-translate-y-0.5 active:scale-95">
          View this ad <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {count > 1 && (
        <div className="flex items-center gap-2 border-t px-1 pb-1 pt-2.5">
          <button aria-label="Previous ad" onClick={() => go(-1)} className={arrow}><ChevronLeft className="h-4 w-4" /></button>
          <div className="flex min-w-0 flex-1 gap-1.5">
            {ads.map((item, dot) => (
              <button key={item.id} aria-label={`Show ${item.title}`} aria-current={dot === index} onClick={() => { setDir(dot > index ? 1 : -1); setIndex(dot); }} className={`min-w-0 flex-1 rounded-xl transition duration-300 ${dot === index ? "" : "opacity-45 hover:opacity-100"}`}>
                <span className={`block h-12 overflow-hidden rounded-xl sm:h-14 ${dot === index ? "ring-2 ring-inset ring-[#f7791e]" : ""}`}>
                  {item.images?.[0]?.url ? <img src={sized(item.images[0].url, 240)} alt="" loading="lazy" className={`h-full w-full object-cover ${dot === index ? "p-0.5 rounded-xl" : ""}`} /> : <span className="bg-aurora block h-full w-full" />}
                </span>
                <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-slate-300/70 dark:bg-white/20">
                  {dot === index && (reduce ? <span className="block h-full w-full bg-[#ff8a34]" /> : <span key={`${index}-${paused}`} className="progress-fill block h-full bg-[#ff8a34]" style={{ ["--dur" as string]: `${DURATION}ms`, animationPlayState: paused ? "paused" : "running" }} />)}
                </span>
              </button>
            ))}
          </div>
          <button aria-label="Next ad" onClick={() => go(1)} className={arrow}><ChevronRight className="h-4 w-4" /></button>
        </div>
      )}
    </div>
  );
}
