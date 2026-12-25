"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, MapPin, Search } from "lucide-react";

type Groups = Record<string, { city: string; slug: string }[]>;

const LAUNCH = /pondi|puduch/i;
const idOf = (state: string) => `state-${state.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

/** Every state and town, with a search box and a list of states to jump between them. */
export function CityFinder({ groups }: { groups: Groups }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const all = useMemo(
    () => Object.entries(groups).sort(([a], [b]) => Number(LAUNCH.test(b)) - Number(LAUNCH.test(a)) || a.localeCompare(b)),
    [groups],
  );
  const shown = all
    .map(([state, cities]) => [state, term ? cities.filter((item) => `${item.city} ${state}`.toLowerCase().includes(term)) : cities] as const)
    .filter(([, cities]) => cities.length);
  const towns = all.reduce((sum, [, cities]) => sum + cities.length, 0);

  return (
    <>
      <div className="border-b bg-card">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1 text-sm text-muted-foreground"><Link href="/" className="hover:text-foreground">Home</Link><ChevronRight className="h-3.5 w-3.5" /><span>Locations</span></nav>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">Browse by location</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground sm:text-base">Choose your town to see ads and local pros close to you. Town Port is launching first in Puducherry, and more towns are being added.</p>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex h-11 w-full max-w-md items-center gap-2.5 rounded-lg border bg-background px-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
              <input value={q} onChange={(event) => setQ(event.target.value)} aria-label="Find your town" placeholder="Search a town or state" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
            </label>
            <p className="text-sm text-muted-foreground">{towns} {towns === 1 ? "town" : "towns"} in {all.length} {all.length === 1 ? "state" : "states"}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[210px_minmax(0,1fr)]">
        <aside className="min-w-0 lg:sticky lg:top-24 lg:h-fit">
          <p className="mb-2 hidden text-sm font-semibold lg:block">States</p>
          <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-0.5 lg:px-0">
            {all.map(([state, cities]) => (
              <li key={state} className="shrink-0">
                <a href={`#${idOf(state)}`} className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm hover:bg-muted lg:border-transparent">
                  <span className="whitespace-nowrap">{state}</span>
                  <span className="text-xs text-muted-foreground">{cities.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0 space-y-7">
          {shown.map(([state, cities]) => {
            const launch = LAUNCH.test(state);
            return (
              <section key={state} id={idOf(state)} className="scroll-mt-24">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-bold">{state}</h2>
                  {launch && <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Launch area</span>}
                  <span className="text-sm text-muted-foreground">{cities.length} {cities.length === 1 ? "town" : "towns"}</span>
                </div>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))] gap-2">
                  {cities.map((city) => (
                    <li key={city.slug}>
                      <Link href={`/search?loc=${city.slug}`} className={`group flex items-center justify-between gap-2 rounded-lg border bg-card px-3 py-2.5 text-sm transition-colors hover:border-primary hover:bg-primary/5 ${launch ? "border-primary/30" : ""}`}>
                        <span className="flex min-w-0 items-center gap-2"><MapPin className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-primary" /><span className="truncate">{city.city}</span></span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60 group-hover:text-primary" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {shown.length === 0 && <p role="status" className="rounded-lg border bg-card p-6 text-center text-sm text-muted-foreground">No town found. <Link href="/contact" className="font-medium text-primary underline">Ask us to add it</Link></p>}

          <section className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3">
            {[
              { title: "Looking for something", text: "Results stay close to you, so you can see an item before you pay.", href: "/search", label: "Search ads" },
              { title: "Selling or offering a service", text: "Pick the town where a buyer would collect the item or meet you.", href: "/post", label: "Post a free ad" },
              { title: "Your town is missing", text: "Tell us its name and state and we will add it.", href: "/contact", label: "Contact us" },
            ].map((item) => (
              <div key={item.title} className="bg-card p-4">
                <h3 className="text-sm font-semibold">{item.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
                <Link href={item.href} className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">{item.label} <ChevronRight className="h-3.5 w-3.5" /></Link>
              </div>
            ))}
          </section>
        </div>
      </div>
    </>
  );
}
