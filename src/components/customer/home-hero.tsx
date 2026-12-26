"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { lookOf } from "@/components/customer/category-looks";
import { Billboard } from "@/components/customer/billboard";
import type { PublicAd } from "@/types";
import { ArrowRight, BadgeCheck, LayoutGrid, Search, ShieldCheck, Zap } from "lucide-react";

const HINTS = ["2 BHK flat for rent", "used Honda Activa", "plumber near me", "part time jobs", "puppies for sale", "wedding photographer"];
const words = ["Cars", "Homes", "Jobs", "Pets", "Gigs", "Deals"];

export function HomeHero({ categories, subsByCategory, ads = [] }: { categories: { name: string; slug: string; iconImage?: string }[]; subsByCategory: Record<string, { name: string; slug: string }[]>; ads?: PublicAd[] }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [sub, setSub] = useState("");
  const [hintIndex, setHintIndex] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const timer = setInterval(() => setHintIndex((value) => (value + 1) % HINTS.length), 2600);
    return () => clearInterval(timer);
  }, [reduce]);
  const hint = HINTS[hintIndex];
  const subs = category ? subsByCategory[category] || [] : [];
  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (category) params.set("category", category);
    if (category && sub) params.set("sub", sub);
    router.push(`/search?${params.toString()}`);
  }
  const showcase = ads.filter((ad) => ad.images?.[0]?.url).slice(0, 5);
  return (
    <section className="relative isolate overflow-hidden">
      <div className="mx-auto grid items-center gap-10 px-4 pb-8 pt-6 sm:px-8 lg:px-16 xl:px-24 2xl:px-32 sm:pt-8 lg:grid-cols-[1.15fr_0.85fr] lg:pb-10 lg:pt-10">
        <div className="min-w-0">
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.6 }}
            className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.4rem]"
          >
            Buy, sell &amp; rent{" "}
            <span className="relative inline-block align-baseline [clip-path:inset(-0.1em_-0.15em_-0.4em_-0.15em)]">
              <span aria-hidden className="invisible">Homes</span>
              {words.map((word, index) => (
                <span
                  key={word}
                  className="text-gradient-hero absolute left-0 top-0 whitespace-nowrap pb-[0.25em] pr-[0.05em] opacity-0"
                  style={reduce ? (index === 0 ? { opacity: 1 } : undefined) : { animation: `wordIn ${words.length * 2.2}s ${index * 2.2}s infinite` }}
                >
                  {word}
                </span>
              ))}
            </span>
            <br />
            right around you.
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.6 }}
            className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg"
          >
            Town Port is your local marketplace. Find great deals nearby or post a free ad and reach buyers in minutes.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.28, duration: 0.6 }}
            className="relative mt-7 max-w-2xl"
          >
            <div className="relative rounded-2xl border bg-card shadow-soft">
              <form onSubmit={submit} className="relative rounded-2xl p-3 sm:p-4">
                <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                  <p className="text-sm font-semibold">What are you looking for?</p>
                </div>

                <div className="group relative flex items-center gap-2 rounded-2xl bg-background pl-4 pr-1.5 ring-1 ring-border transition focus-within:ring-2 focus-within:ring-primary">
                  <Search className="h-5 w-5 shrink-0 text-primary " />
                  <div className="relative min-w-0 flex-1">
                    <input value={q} onChange={(event) => setQ(event.target.value)} name="q" aria-label="Search ads" className="relative z-10 w-full bg-transparent py-3.5 text-base outline-none" />
                    {!q && (
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span key={hint} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="pointer-events-none absolute inset-y-0 left-0 flex items-center truncate text-base text-muted-foreground/70">
                          Try &ldquo;{hint}&rdquo;
                        </motion.span>
                      </AnimatePresence>
                    )}
                  </div>
                  <button className="btn-shine bg-aurora group/btn inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold text-white shadow-glow transition active:scale-95 sm:px-7">
                    Search <ArrowRight className="h-4 w-4 transition group-hover/btn:translate-x-1" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                  {[{ slug: "", name: "All categories", iconImage: "", Icon: LayoutGrid, text: "" }, ...categories.map((item) => ({ slug: item.slug, name: item.name, iconImage: item.iconImage || "", Icon: lookOf(item.slug).icon, text: lookOf(item.slug).text }))].map(({ slug, name, Icon, text, iconImage }, index) => {
                    const on = category === slug;
                    return (
                      <motion.button
                        type="button"
                        key={slug || "all"}
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 + index * 0.04 }}
                                                whileTap={{ scale: 0.94 }}
                        onClick={() => { setCategory(on && slug ? "" : slug); setSub(""); }}
                        className={`relative inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition-colors ${on ? "border-transparent text-white" : "bg-background hover:border-primary/50 hover:text-primary"}`}
                      >
                        {on && <motion.span layoutId="hero-chip" transition={{ type: "spring", stiffness: 420, damping: 32 }} className="bg-aurora absolute inset-0 rounded-full shadow-md" />}
                        <span className="relative inline-flex items-center gap-1.5">{iconImage ? <img src={iconImage} alt="" className="h-4 w-4 rounded-sm bg-white object-contain" /> : <Icon className={`h-3.5 w-3.5 ${on ? "" : text}`} />} {name}</span>
                      </motion.button>
                    );
                  })}
                </div>

                <AnimatePresence initial={false}>
                  {subs.length > 0 && (
                    <motion.div key={category} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <p className="mb-1.5 mt-3 px-1 text-[11px] font-bold text-muted-foreground">Narrow it down</p>
                      <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
                        {subs.map((item) => (
                          <button type="button" key={item.slug} onClick={() => setSub(sub === item.slug ? "" : item.slug)} className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${sub === item.slug ? "border-primary bg-primary text-primary-foreground" : "bg-background hover:border-primary/50 hover:text-primary"}`}>{item.name}</button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </div>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.6 }}
            className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-muted-foreground"
          >
            <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-accent" /> Free to post</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-accent" /> Moderated listings</span>
            <span className="inline-flex items-center gap-2"><Zap className="h-4 w-4 text-accent" /> Contact sellers directly</span>
          </motion.div>
        </div>

        {showcase.length > 0 ? (
          <div className="relative min-w-0">
            <Billboard ads={showcase} />
          </div>
        ) : null}
      </div>
    </section>
  );
}
