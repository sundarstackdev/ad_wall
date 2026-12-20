"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, Crosshair, PhoneCall, Search, Wrench, X } from "lucide-react";
import { TRADES } from "@/lib/trades";
import { TRADE_ICONS } from "@/components/customer/trade-icons";

const HOLD = 3200;
const photo = (url: string) => `${url}?auto=format&fit=crop&w=700&h=800&q=65`;

/**
 * Local Pros band on the home page: a strip of photographs, one per trade. The active one opens wide;
 * it moves along by itself and stops while the visitor is pointing at or touching it.
 */
export function LocalProsSection() {
  const reduce = useReducedMotion();
  const [now, setNow] = useState(0);
  const [held, setHeld] = useState(false);
  const [wide, setWide] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const visible = useInView(stage, { margin: "-80px" });
  // finding a category by typing beats going through twelve photos
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const list = needle ? TRADES.filter((trade) => `${trade.name} ${trade.tip}`.toLowerCase().includes(needle)) : TRADES;
  const current = needle ? list[0] || TRADES[0] : TRADES[now];
  // on phones the row scrolls along with the headline, and a swipe takes over
  const playing = visible && !held && !reduce && !query;
  // true while the row is scrolling by itself, so those scroll events don't pull the headline back
  const auto = useRef(false);
  const search = (value: string) => {
    setQuery(value);
    setNow(0);
    stage.current?.scrollTo({ left: 0 });
  };

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const followSwipe = (row: HTMLDivElement) => {
    if (wide || auto.current) return;
    const cards = row.children as HTMLCollectionOf<HTMLElement>;
    const step = cards[1].offsetLeft - cards[0].offsetLeft;
    const atEnd = row.scrollLeft >= row.scrollWidth - row.clientWidth - 2;
    setNow(atEnd ? TRADES.length - 1 : Math.min(TRADES.length - 1, Math.round(row.scrollLeft / step)));
  };

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      const next = (now + 1) % TRADES.length;
      const row = stage.current;
      if (!wide && row) {
        const cards = row.children as HTMLCollectionOf<HTMLElement>;
        auto.current = true;
        // scrolls the row only, never the page
        row.scrollTo({ left: cards[next].offsetLeft - cards[0].offsetLeft, behavior: "smooth" });
      }
      setNow(next);
    }, HOLD);
    return () => clearTimeout(timer);
  }, [playing, now, wide]);

  return (
    <section className="mx-auto mt-10 px-3 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
      <div className="mx-auto max-w-6xl overflow-hidden brand-band rounded-[2rem] border p-4 text-foreground shadow-[0_30px_60px_-35px_rgba(30,41,59,0.45)] sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Call your local
              <span className="block overflow-hidden pb-1">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={current.slug} initial={reduce ? false : { y: "100%" }} animate={{ y: 0 }} exit={reduce ? undefined : { y: "-100%" }} transition={{ duration: 0.3, ease: [0.76, 0, 0.18, 1] }} className="block text-[1.6rem] text-[#c2500a] dark:text-[#ffa45c] sm:text-4xl">{current.name}.</motion.span>
                </AnimatePresence>
              </span>
            </h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">Skilled people from your town. Call or WhatsApp them directly, with no middleman and no fees.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link href="/pros" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7791e] to-[#dc4f06] px-5 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-600/30 transition hover:-translate-y-0.5"><Crosshair className="h-4 w-4" /> Find near me</Link>
            <Link href="/post?trade=plumber" className="inline-flex items-center gap-2 rounded-full border bg-card px-5 py-3 text-sm font-bold transition hover:border-foreground"><Wrench className="h-4 w-4" /> I am a pro: list free</Link>
          </div>
        </div>

        <div className="relative mt-5 lg:max-w-md">
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={query} onChange={(event) => search(event.target.value)} aria-label="Find a category" placeholder="Find a category: plumber, driver…" enterKeyHint="search" className="w-full rounded-full border border-slate-300 bg-white py-3 pl-11 pr-11 text-base text-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-[#f7791e]" />
          {query && <button type="button" aria-label="Clear search" onClick={() => search("")} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-slate-500"><X className="h-4 w-4" /></button>}
        </div>
        {list.length === 0 && <p role="status" className="mt-3 rounded-2xl border bg-card p-5 text-sm text-muted-foreground">No category matches that word. <Link href="/pros" className="font-bold text-[#c2500a] underline dark:text-[#ffa45c]">See all local pros</Link></p>}

        {/* search results stay card sized, so one match never stretches across the band */}
        {needle && list.length > 0 && (
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {list.map((trade) => {
              const Icon = TRADE_ICONS[trade.icon] || Wrench;
              return (
                <motion.li key={trade.slug} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                  <Link href={`/pros?trade=${trade.slug}`} className="group relative flex h-48 flex-col justify-end overflow-hidden rounded-2xl p-3 text-white">
                    <img src={photo(trade.image)} alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <span className={`relative grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br ${trade.color}`}><Icon className="h-4 w-4" strokeWidth={1.9} /></span>
                    <span className="relative mt-2 block font-display text-base font-extrabold leading-tight">{trade.name}</span>
                    <span className="relative mt-0.5 block text-[11px] leading-snug text-white/75">{trade.tip}</span>
                  </Link>
                </motion.li>
              );
            })}
          </ul>
        )}

        {/* one strip per trade: a row that opens on desktop, a swipeable row of cards on phones */}
        <div ref={stage} onScroll={(event) => followSwipe(event.currentTarget)} onPointerDown={() => { auto.current = false; }} onTouchStart={() => { auto.current = false; }} onWheel={() => { auto.current = false; }} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)} className={`no-scrollbar mt-3 ${needle ? "hidden" : "flex"} snap-x snap-mandatory gap-2 overflow-x-auto lg:h-[22rem] lg:snap-none lg:overflow-hidden`}>
          {TRADES.map((trade, index) => {
            const on = index === now;
            const Icon = TRADE_ICONS[trade.icon] || Wrench;
            return (
              <motion.div
                key={trade.slug}
                initial={reduce ? false : { opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: reduce ? 0 : Math.min(index, 8) * 0.05, duration: 0.5 }}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setNow(index); }}
                className={`relative h-72 w-[68%] shrink-0 snap-start overflow-hidden rounded-2xl text-white sm:w-[40%] lg:h-full lg:w-0 lg:shrink lg:basis-0 lg:transition-[flex-grow] lg:duration-700 lg:ease-[cubic-bezier(.76,0,.18,1)] ${on ? "lg:grow-[9]" : "lg:grow"}`}
              >
                <img src={photo(trade.image)} alt="" loading="lazy" decoding="async" className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${on ? "scale-105" : "lg:scale-100 lg:brightness-[0.85] lg:saturate-[0.8]"}`} />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                <Link href={`/pros?trade=${trade.slug}`} onFocus={() => setNow(index)} aria-label={`Find a ${trade.name}`} className="absolute inset-0 flex items-end p-3">
                  {/* closed strip: icon and the name read upwards */}
                  <span className={`absolute inset-x-0 bottom-3 hidden flex-col items-center gap-3 transition-opacity duration-300 lg:flex ${on ? "opacity-0" : "opacity-100 delay-300"}`}>
                    <span className="rotate-180 whitespace-nowrap text-sm font-bold [writing-mode:vertical-rl]">{trade.name}</span>
                    <span className={`grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br ${trade.color}`}><Icon className="h-4 w-4" strokeWidth={1.9} /></span>
                  </span>
                  {/* open strip: the details */}
                  <span className={`flex w-full items-center gap-3 transition duration-500 lg:min-w-[16rem] ${on ? "lg:translate-y-0 lg:opacity-100 lg:delay-200" : "lg:translate-y-6 lg:opacity-0"}`}>
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${trade.color} shadow-lg`}><Icon className="h-5 w-5" strokeWidth={1.8} /></span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className="block font-display text-lg font-extrabold lg:text-2xl">{trade.name}</span>
                      <span className="mt-0.5 line-clamp-2 text-xs text-white/75">{trade.tip}</span>
                    </span>
                    <span className="hidden h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-slate-900 sm:grid"><ArrowRight className="h-4 w-4" /></span>
                  </span>
                </Link>
                {/* time left on this trade */}
                {on && playing && <motion.span aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: HOLD / 1000, ease: "linear" }} className="absolute inset-x-0 top-0 h-1 origin-left bg-[#ff8a34]" />}
              </motion.div>
            );
          })}
        </div>

        <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground"><PhoneCall className="h-3.5 w-3.5 text-[#25D366]" /> Free for pros to list. Customers call directly.</p>
      </div>
    </section>
  );
}
