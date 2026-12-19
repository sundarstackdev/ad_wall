"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryExplorer } from "@/components/customer/category-explorer";
import { HomeHero } from "@/components/customer/home-hero";
import { Reveal } from "@/components/customer/reveal";
import { MostViewed } from "@/components/customer/most-viewed";
import { LocalProsSection } from "@/components/customer/local-pros-section";
import type { PublicAd } from "@/types";

const columnOrder = ["vehicles", "for-rent", "pets", "items-for-sale", "services", "real-estate", "community", "jobs"];

type Category = { name: string; slug: string; icon: string };
type Sub = { name: string; slug: string };

export function HomeDirectory({ categories, subsByCategory, ads = [] }: { categories: Category[]; subsByCategory: Record<string, Sub[]>; ads?: PublicAd[] }) {
  // Home shows what people actually look at: the most viewed live ads.
  const byViews = [...ads].sort((a, b) => (b.views || 0) - (a.views || 0));
  const ordered = [...categories]
    .filter((item) => item.slug === "local-pros" || (subsByCategory[item.slug] || []).length > 0)
    .sort((a, b) => {
      const left = columnOrder.indexOf(a.slug);
      const right = columnOrder.indexOf(b.slug);
      return (left === -1 ? 99 : left) - (right === -1 ? 99 : right);
    });

  return (
    <div className="home-wash pb-4">
      <HomeHero categories={ordered.map((item) => ({ name: item.name, slug: item.slug }))} subsByCategory={subsByCategory} ads={byViews} />

      <section className="mx-auto mt-10 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
        <Reveal>
          <div className="mb-5 text-center">
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">Browse by <span className="text-primary">category</span></h2>
            <p className="mt-1 text-sm text-muted-foreground">Pick a category to look inside it.</p>
          </div>
        </Reveal>
        <CategoryExplorer categories={ordered} subsByCategory={subsByCategory} />
      </section>

      <MostViewed ads={byViews} />

      <LocalProsSection />

      <section className="mx-auto mt-10 px-4 sm:px-8 lg:px-16 xl:px-24 2xl:px-32">
        <Reveal>
          <div className="bg-aurora relative flex flex-col items-center justify-between gap-4 overflow-hidden rounded-3xl px-6 py-9 text-center text-white shadow-glow sm:flex-row sm:px-10 sm:text-left">
            <div className="pointer-events-none absolute -left-10 -top-12 h-44 w-44 animate-drift rounded-full bg-white/15 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-14 right-24 h-48 w-48 animate-drift rounded-full bg-orange-400/30 blur-3xl [animation-delay:-6s]" />
            <div className="relative">
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">Have something to sell, rent or offer?</h2>
              <p className="mt-1 text-sm text-white/85 sm:text-base">Post a free ad in a few minutes and reach people nearby.</p>
            </div>
            <Link href="/post" className="btn-shine bg-sunrise relative inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:scale-105 active:scale-95">
              Post a free ad <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
