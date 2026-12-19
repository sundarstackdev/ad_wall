import type { Metadata } from "next";
import { Closing, InfoHero } from "@/components/customer/info-blocks";
import { HelpCenter } from "@/components/customer/help-center";
import { FAQ_GROUPS, PHOTO } from "@/components/customer/info-content";
import { loadContent } from "@/lib/services/listings";

export const metadata: Metadata = { title: "Help", alternates: { canonical: "/help" } };

// Questions the database was first filled with: covered, or meant for testing rather than visitors.
const SEEDED = ["How do I post an ad?", "Can a customer sign in to the admin panel?", "Can an admin use the customer site?"];

export default async function HelpPage() {
  let extra: { question: string; answer: string }[] = [];
  try {
    const content = await loadContent("help");
    const known = new Set([...SEEDED, ...FAQ_GROUPS.flatMap((group) => group.items.map((item) => item.question))]);
    extra = content.faqs.filter((item) => !known.has(item.question)).map((item) => ({ question: item.question, answer: item.answer }));
  } catch {
    extra = [];
  }
  return (
    <div>
      <InfoHero title="Help / FAQ" subtitle="Answers about accounts, posting, buying, Local Pros and staying safe. Search, or pick a topic." photo={PHOTO.speech} crumb="Help" />
      <HelpCenter extra={extra} />
      <Closing cta={{ title: "Still stuck?", text: "Write to us and tell us what you were trying to do.", href: "/contact", label: "Contact us" }} />
    </div>
  );
}
