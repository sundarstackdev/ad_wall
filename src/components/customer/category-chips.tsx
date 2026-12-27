import Link from "next/link";

type Cat = { slug: string; name: string; iconImage?: string };

/** One-tap category filter for the search page. Keeps the other search words and filters; switching category starts again at page 1. */
export function CategoryChips({ categories, active = "", params }: { categories: Cat[]; active?: string; params: Record<string, string> }) {
  const href = (slug: string) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (slug) next.set("category", slug);
    else next.delete("category");
    const query = next.toString();
    return query ? `/search?${query}` : "/search";
  };
  const chip = (on: boolean) => `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground hover:border-primary/50 hover:text-primary"}`;
  return (
    <nav aria-label="Filter by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
      <Link href={href("")} aria-current={!active ? "page" : undefined} className={chip(!active)}>All categories</Link>
      {categories.map((category) => (
        <Link key={category.slug} href={href(category.slug)} aria-current={active === category.slug ? "page" : undefined} className={chip(active === category.slug)}>
          {category.iconImage && <img src={category.iconImage} alt="" className={`h-4 w-4 rounded-sm object-contain ${active === category.slug ? "brightness-0 invert" : ""}`} />}
          {category.name}
        </Link>
      ))}
    </nav>
  );
}
