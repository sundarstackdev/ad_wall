import type { Metadata } from "next";
import { InfoView } from "@/components/customer/info-view";
import { INFO } from "@/components/customer/info-content";
import { loadContent } from "@/lib/services/listings";

type Slug = keyof typeof INFO;

// The one-line texts the database was first filled with; only wording an admin has changed since is shown.
const SEEDED = [
  "Town Port is a local classifieds marketplace for people who want a calmer way to buy, sell, rent, and hire.",
  "Meet in public, inspect items before paying, and never send wire transfers or gift cards to a stranger.",
  "Post accurate ads, keep your account private, and follow the law. We may remove listings or block accounts that break these terms.",
  "Seller email addresses are hidden on public pages and used only to relay messages. We store account, ad, and security records to run the site.",
];

export async function Editorial({ slug }: { slug: Slug }) {
  let note = "";
  try {
    const content = await loadContent(slug);
    const page = content.page as { content?: string } | null;
    const text = (page?.content || "").trim().replace(/AdWall/g, "Town Port");
    if (text && !SEEDED.includes(text)) note = text;
  } catch {
    /* database optional until seeded */
  }
  return <InfoView slug={slug} note={note} />;
}

export function editorialMetadata(slug: Slug): Metadata {
  return { title: INFO[slug].title, description: INFO[slug].subtitle, alternates: { canonical: `/${slug}` } };
}
