"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { lookOf } from "@/components/customer/category-looks";
import { subIcon } from "@/components/customer/sub-icons";

type Category = { name: string; slug: string };
type Sub = { name: string; slug: string };

const EASE = [0.76, 0, 0.18, 1] as const;

// A real photograph for each category (Unsplash). A category without one shows its colour instead.
const PHOTOS: Record<string, string> = {
  vehicles: "1503376780353-7e6692767b70",
  "for-rent": "1522708323590-d24dbb6b0267",
  pets: "1514888286974-6c03e2ca1dba",
  "items-for-sale": "1555041469-a586c61ea9bc",
  services: "1504148455328-c376907d081c",
  "real-estate": "1564013799919-ab600027ffc6",
  community: "1529156069898-49953e39b3ac",
  jobs: "1521737711867-e3b97375f902",
  "local-pros": "1621905251189-08b45d6a269e",
};
const photoUrl = (slug: string, width: number) => (PHOTOS[slug] ? `https://images.unsplash.com/photo-${PHOTOS[slug]}?auto=format&fit=crop&w=${width}&q=70` : "");

const pageOf = (slug: string) => (slug === "local-pros" ? "/pros" : `/category/${slug}`);
const typeOf = (slug: string, sub: string) => (slug === "local-pros" ? `/pros?trade=${sub}` : `/category/${slug}/${sub}`);

function Types({ category, subs }: { category: Category; subs: Sub[] }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const look = lookOf(category.slug);
  const term = q.trim().toLowerCase();
  const matches = term ? subs.filter((sub) => sub.name.toLowerCase().includes(term)) : subs;
  return (
    <motion.div initial={reduce ? false : { opacity: 0, y: 34 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.2, duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }} className="rounded-2xl border bg-card/95 p-3 text-foreground shadow-2xl">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className="text-sm font-bold"><span className={`mr-2 inline-block rounded-md bg-gradient-to-br ${look.icon_bg} px-2 py-0.5 text-xs font-extrabold text-white`}>{subs.length}</span>types to explore</p>
        {subs.length > 9 && (
          <label className="flex w-40 items-center gap-2 rounded-full bg-muted px-3 py-1.5 transition focus-within:ring-2 focus-within:ring-primary sm:w-52">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Find a type" aria-label={`Find a type in ${category.name}`} className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground" />
          </label>
        )}
      </div>
      {/* chips: each is only as wide as its name, so many fit and none is cut off */}
      <ul className="flex max-h-72 flex-wrap content-start gap-2 overflow-y-auto pb-1 pr-1 pt-0.5 lg:max-h-48">
        {matches.map((sub, index) => {
          const Icon = subIcon(sub.name, look.icon);
          return (
            <motion.li key={sub.slug} initial={reduce ? false : { opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce || term ? 0 : 0.3 + Math.min(index, 18) * 0.025, type: "spring", stiffness: 420, damping: 24 }} className="max-w-full">
              <Link href={typeOf(category.slug, sub.slug)} className="group/type relative flex items-center gap-2 overflow-hidden rounded-full border bg-card py-1 pl-1 pr-3.5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-transparent hover:text-white hover:shadow-md focus-visible:border-transparent focus-visible:text-white">
                <span aria-hidden className={`absolute inset-0 bg-gradient-to-r ${look.icon_bg} opacity-0 transition-opacity duration-200 group-hover/type:opacity-100 group-focus-visible/type:opacity-100`} />
                <span className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br ${look.icon_bg} text-white ring-white/50 group-hover/type:ring-1`}><Icon className="h-3.5 w-3.5" strokeWidth={2} /></span>
                <span className="relative text-[13px] font-semibold leading-tight">{sub.name}</span>
              </Link>
            </motion.li>
          );
        })}
        {matches.length === 0 && <li className="w-full py-4 text-center text-xs text-muted-foreground">No type matches &ldquo;{q}&rdquo;.</li>}
      </ul>
    </motion.div>
  );
}

/** The photograph wipes in from the left while settling from a slight zoom. */
function Picture({ slug, width }: { slug: string; width: number }) {
  const reduce = useReducedMotion();
  const src = photoUrl(slug, width);
  return (
    <motion.div
      initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
      animate={{ clipPath: "inset(0 0% 0 0)" }}
      exit={{ opacity: 0.99, transition: { duration: reduce ? 0 : 0.75 } }}
      transition={{ duration: 0.7, ease: EASE }}
      className={`absolute inset-0 overflow-hidden bg-gradient-to-br ${lookOf(slug).icon_bg}`}
    >
      {src && <motion.img src={src} alt="" initial={reduce ? false : { scale: 1.25 }} animate={{ scale: 1.02 }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }} className="h-full w-full object-cover" />}
    </motion.div>
  );
}

/**
 * Categories as an index of big names beside one large picture. Pointing at a name (or tapping it) wipes
 * its picture in and brings up its types; until then no types are shown.
 */
export function CategoryExplorer({ categories, subsByCategory }: { categories: Category[]; subsByCategory: Record<string, Sub[]> }) {
  const reduce = useReducedMotion();
  const [active, setActive] = useState("");
  const [opened, setOpened] = useState("");
  const intent = useRef<ReturnType<typeof setTimeout> | null>(null);
  const preloaded = useRef(false);

  const shown = categories.find((item) => item.slug === active) || categories[0];

  useEffect(() => () => { if (intent.current) clearTimeout(intent.current); }, []);

  // Fetch the other pictures once the visitor shows interest, so a wipe never reveals an empty frame.
  function preload() {
    if (preloaded.current) return;
    preloaded.current = true;
    categories.forEach((item) => { const src = photoUrl(item.slug, 1100); if (src) new Image().src = src; });
  }

  /** A short pause, so sweeping the pointer across the list does not flash through every picture. */
  function aim(slug: string) {
    if (intent.current) clearTimeout(intent.current);
    intent.current = setTimeout(() => setActive(slug), 110);
  }

  if (!shown) return null;
  const subs = subsByCategory[shown.slug] || [];

  return (
    <div onPointerEnter={preload} className="mx-auto max-w-6xl overflow-hidden brand-band brand-band-flip rounded-[2rem] border text-foreground shadow-[0_30px_60px_-35px_rgba(30,41,59,0.45)]">
      {/* desktop and laptop: index on the left, stage on the right */}
      <div className="hidden lg:grid lg:grid-cols-[22rem_minmax(0,1fr)]">
        <ul className="flex flex-col justify-center gap-1 p-4">
          {categories.map((category, index) => {
            const on = shown.slug === category.slug;
            const look = lookOf(category.slug);
            const count = (subsByCategory[category.slug] || []).length;
            return (
              <motion.li key={category.slug} initial={reduce ? false : { opacity: 0, x: -40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: reduce ? 0 : index * 0.05, duration: 0.5 }}>
                <Link
                  href={pageOf(category.slug)}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") aim(category.slug); }}
                  onPointerLeave={() => { if (intent.current) clearTimeout(intent.current); }}
                  onFocus={() => setActive(category.slug)}
                  onClick={(event) => { if ((event.nativeEvent as PointerEvent).pointerType === "touch" && active !== category.slug) { event.preventDefault(); setActive(category.slug); } }}
                  className="group relative flex items-center gap-3 rounded-2xl p-2 pr-3"
                >
                  {on && (
                    <motion.span layoutId="cat-marker" transition={{ type: "spring", stiffness: 380, damping: 34 }} className="absolute inset-0 overflow-hidden rounded-2xl border bg-card shadow-md">
                      <span className={`absolute inset-0 bg-gradient-to-r ${look.icon_bg} opacity-15 [mask-image:linear-gradient(to_right,#000,transparent)]`} />
                    </motion.span>
                  )}
                  <span className={`relative grid h-10 w-10 shrink-0 place-items-center rounded-xl transition duration-300 ${on ? `bg-gradient-to-br ${look.icon_bg} scale-110 text-white shadow-lg` : "bg-muted text-muted-foreground group-hover:text-foreground"}`}><look.icon className="h-5 w-5" strokeWidth={1.8} /></span>
                  <span className={`relative min-w-0 flex-1 font-display text-lg font-extrabold tracking-tight transition-colors duration-300 ${on ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>{category.name}</span>
                  {count > 0 && <span className={`relative shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors ${on ? "bg-foreground text-background" : "bg-muted text-muted-foreground"}`}>{count}</span>}
                </Link>
              </motion.li>
            );
          })}
        </ul>

        <div className="relative m-2 min-h-[35rem] overflow-hidden rounded-3xl text-white">
          <AnimatePresence initial={false}>
            <Picture key={shown.slug} slug={shown.slug} width={1100} />
          </AnimatePresence>
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-6 xl:p-8">
            <div className="overflow-hidden pb-1">
              <motion.h3 key={shown.slug} initial={reduce ? false : { y: "110%" }} animate={{ y: 0 }} transition={{ delay: 0.2, duration: 0.55, ease: EASE }} className="font-display text-5xl font-extrabold leading-none tracking-tight">{shown.name}</motion.h3>
            </div>
            <p className="mt-2 text-sm text-white/80">{lookOf(shown.slug).tagline}</p>
            {active && subs.length > 0 && <div key={active} className="mt-4"><Types category={shown} subs={subs} /></div>}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link href={pageOf(shown.slug)} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-slate-900 transition hover:gap-3">
                See all in {shown.name} <ArrowRight className="h-4 w-4" />
              </Link>
              {!active && subs.length > 0 && (
                <button type="button" onClick={() => setActive(shown.slug)} className="rounded-full border border-white/50 px-5 py-2.5 text-sm font-bold transition hover:bg-white/15">Show {subs.length} types</button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* phones and tablets: the same index, opening in place */}
      <ul className="divide-y divide-border lg:hidden">
        {categories.map((category) => {
          const on = opened === category.slug;
          const list = subsByCategory[category.slug] || [];
          const src = photoUrl(category.slug, 160);
          return (
            <li key={category.slug}>
              <button type="button" aria-expanded={on} onClick={() => setOpened(on ? "" : category.slug)} className="flex w-full items-center gap-3 px-4 py-3 text-left">
                <span className={`h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br ${lookOf(category.slug).icon_bg}`}>{src && <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>
                <span className="min-w-0 flex-1 font-display text-xl font-extrabold leading-tight">{category.name}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 ${on ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div initial={reduce ? false : { height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
                    <div className="relative min-h-[15rem] text-white">
                      <Picture slug={category.slug} width={800} />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/20" />
                      <div className="relative flex min-h-[15rem] flex-col justify-end gap-3 p-4">
                        {list.length > 0 && <Types category={category} subs={list} />}
                        <Link href={pageOf(category.slug)} className="inline-flex items-center gap-2 self-start rounded-full bg-white px-4 py-2 text-sm font-extrabold text-slate-900">See all <ArrowRight className="h-4 w-4" /></Link>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
