"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MapPin, Search } from "lucide-react";

type Groups = Record<string, { city: string; slug: string }[]>;

export function CityFinder({ groups }: { groups: Groups }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const shown = Object.entries(groups)
    .map(([state, cities]) => [state, cities.filter((item) => `${item.city} ${state}`.toLowerCase().includes(term))] as const)
    .filter(([, cities]) => cities.length);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <label className="flex items-center gap-3 rounded-full border bg-card px-5 py-3 shadow-soft focus-within:ring-2 focus-within:ring-primary">
        <Search className="h-5 w-5 shrink-0 text-primary" />
        <input value={q} onChange={(event) => setQ(event.target.value)} aria-label="Find your town" placeholder="Find your town or state" className="min-w-0 flex-1 bg-transparent text-base outline-none" />
      </label>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {shown.map(([state, cities], index) => (
          <motion.section key={state} initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (index % 2) * 0.08 }} className="rounded-3xl border bg-card p-5 shadow-soft">
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold"><span className="bg-aurora grid h-9 w-9 place-items-center rounded-xl text-white"><MapPin className="h-4 w-4" /></span>{state}<span className="ml-auto text-xs font-semibold text-muted-foreground">{cities.length} {cities.length === 1 ? "town" : "towns"}</span></h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {cities.map((city) => <Link key={city.slug} href={`/search?loc=${city.slug}`} className="rounded-full border bg-background px-3.5 py-1.5 text-sm font-medium transition hover:-translate-y-0.5 hover:border-transparent hover:bg-primary hover:text-primary-foreground">{city.city}</Link>)}
            </div>
          </motion.section>
        ))}
      </div>
      {shown.length === 0 && <p role="status" className="mt-5 rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">No town found. <Link href="/contact" className="font-bold text-primary underline">Ask us to add it</Link></p>}
    </div>
  );
}
