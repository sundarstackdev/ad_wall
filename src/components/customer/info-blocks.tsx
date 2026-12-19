"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Check, ChevronRight, X } from "lucide-react";
import { photoUrl, type InfoDoc, type InfoSection } from "@/components/customer/info-content";

/** Full-width photograph that opens every information page, with the title rising over it. */
export function InfoHero({ title, subtitle, photo, crumb, facts }: { title: string; subtitle: string; photo: string; crumb: string; facts?: InfoDoc["facts"] }) {
  const reduce = useReducedMotion();
  const up = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.6 } });
  return (
    <header className="px-3 pt-3 sm:px-6">
      <div className="relative isolate mx-auto flex min-h-[20rem] max-w-6xl flex-col justify-end overflow-hidden rounded-[2rem] bg-slate-900 p-5 text-white sm:min-h-[24rem] sm:p-10">
        <motion.img src={photoUrl(photo, 1400)} alt="" initial={reduce ? false : { scale: 1.25 }} animate={{ scale: 1 }} transition={{ duration: 1.8, ease: [0.2, 0.8, 0.2, 1] }} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-950/65 to-slate-950/20" />
        <nav aria-label="Breadcrumb" className="mb-auto flex items-center gap-1 text-sm text-white/80"><Link href="/" className="hover:text-white">Home</Link><ChevronRight className="h-3.5 w-3.5" /><span>{crumb}</span></nav>
        <motion.h1 {...up(0.15)} className="mt-6 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">{title}</motion.h1>
        <motion.p {...up(0.3)} className="mt-3 max-w-2xl text-sm leading-7 text-white/85 sm:text-lg">{subtitle}</motion.p>
      </div>
      {facts && (
        <ul className="relative mx-auto -mt-4 grid max-w-5xl grid-cols-2 overflow-hidden rounded-3xl border bg-card shadow-soft lg:grid-cols-4">
          {facts.map(([value, label], index) => (
            <motion.li key={label} {...up(0.45 + index * 0.08)} className="border-b border-r p-4 text-center lg:border-b-0">
              <span className="block font-display text-2xl font-extrabold text-primary sm:text-3xl">{value}</span>
              <span className="text-xs text-muted-foreground sm:text-sm">{label}</span>
            </motion.li>
          ))}
        </ul>
      )}
    </header>
  );
}

/** Sticky row of chapter names; the one on screen is highlighted. */
export function ChapterBar({ sections }: { sections: InfoSection[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); }), { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach((section) => { const node = document.getElementById(section.id); if (node) seen.observe(node); });
    return () => seen.disconnect();
  }, [sections]);
  return (
    <nav aria-label="On this page" className="sticky top-[5.25rem] z-20 mx-auto mt-6 hidden w-fit max-w-full gap-1 rounded-full border bg-card/95 p-1.5 shadow-soft backdrop-blur md:flex">
      {sections.map((section) => (
        <a key={section.id} href={`#${section.id}`} className={`relative whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-bold transition-colors ${active === section.id ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          {active === section.id && <motion.span layoutId="chapter-pill" className="absolute inset-0 rounded-full bg-primary" />}
          <span className="relative">{section.nav}</span>
        </a>
      ))}
    </nav>
  );
}

/** One chapter: a photograph that stays put beside its text, swapping sides each time. */
export function Chapter({ section, flip }: { section: InfoSection; flip: boolean }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  return (
    <section ref={ref} id={section.id} className="mx-auto grid max-w-6xl scroll-mt-36 items-start gap-6 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:gap-12">
      {/* the wrapper is what gets watched: a fully clipped element never counts as on screen */}
      <motion.div initial={reduce ? false : "hidden"} whileInView="shown" viewport={{ once: true, amount: 0.15 }} className={`lg:sticky lg:top-40 ${flip ? "lg:order-2" : ""}`}>
        <motion.div variants={{ hidden: { clipPath: flip ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }, shown: { clipPath: "inset(0 0% 0 0%)" } }} transition={{ duration: 0.9, ease: [0.76, 0, 0.18, 1] }} className="relative h-56 overflow-hidden rounded-[2rem] bg-muted sm:h-80 lg:h-[26rem]">
          <motion.img src={photoUrl(section.photo)} alt="" loading="lazy" decoding="async" style={reduce ? undefined : { y: drift, scale: 1.15 }} className="h-full w-full object-cover" />
          <span className="absolute bottom-4 left-4 grid h-14 w-14 place-items-center rounded-2xl bg-white text-blue-800 shadow-xl"><section.icon className="h-7 w-7" strokeWidth={1.7} /></span>
        </motion.div>
      </motion.div>
      <div>
        <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">{section.title}</h2>
        <p className="mt-3 text-base leading-8 text-muted-foreground">{section.body}</p>
        <ul className="mt-5 divide-y border-y">
          {section.points.map((point, index) => (
            <motion.li key={point.t} initial={reduce ? false : { opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08, duration: 0.45 }} className="group flex gap-4 py-4">
              <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><ArrowRight className="h-3.5 w-3.5" /></span>
              <span><span className="block font-bold">{point.t}</span><span className="mt-0.5 block text-sm leading-6 text-muted-foreground">{point.d}</span></span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Two facing lists, for example what to do and what to avoid. */
export function Split({ split }: { split: InfoDoc["split"] }) {
  const reduce = useReducedMotion();
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h2 className="text-center font-display text-2xl font-extrabold sm:text-4xl">{split.title}</h2>
      <div className="mt-6 grid overflow-hidden rounded-[2rem] border shadow-soft md:grid-cols-2">
        {[{ list: split.yes, good: true }, { list: split.no, good: false }].map(({ list: [heading, items], good }) => (
          <div key={heading} className={`p-6 sm:p-8 ${good ? "bg-emerald-50 dark:bg-emerald-950/40" : "bg-rose-50 dark:bg-rose-950/40"}`}>
            <h3 className={`font-display text-xl font-extrabold ${good ? "text-emerald-700 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>{heading}</h3>
            <ul className="mt-4 space-y-3">
              {items.map((item, index) => (
                <motion.li key={item} initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.07 }} className="flex gap-3 text-sm font-medium leading-6 sm:text-base">
                  <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-white ${good ? "bg-emerald-600" : "bg-rose-600"}`}>{good ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}</span>
                  {item}
                </motion.li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Closing({ cta }: { cta: InfoDoc["cta"] }) {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-4 pt-6 sm:px-6">
      <div className="bg-aurora flex flex-col items-center justify-between gap-4 rounded-[2rem] px-6 py-9 text-center text-white shadow-glow sm:flex-row sm:px-10 sm:text-left">
        <div><h2 className="font-display text-2xl font-extrabold sm:text-3xl">{cta.title}</h2><p className="mt-1 text-white/85">{cta.text}</p></div>
        <Link href={cta.href} className="btn-shine inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-slate-900 transition hover:scale-105">{cta.label} <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </section>
  );
}
