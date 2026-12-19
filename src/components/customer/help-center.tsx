"use client";

import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MessageSquare, Search } from "lucide-react";
import { FaqList } from "@/components/customer/faq-list";
import { FAQ_GROUPS } from "@/components/customer/info-content";

/** Searchable questions, grouped by topic. `extra` holds questions added by an admin. */
export function HelpCenter({ extra }: { extra: { question: string; answer: string }[] }) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState("");
  const term = q.trim().toLowerCase();
  const all = extra.length ? [...FAQ_GROUPS, { group: "More questions", icon: MessageSquare, items: extra }] : FAQ_GROUPS;
  const groups = all
    .filter((group) => term || !topic || group.group === topic)
    .map((group) => ({ ...group, items: group.items.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(term)) }))
    .filter((group) => group.items.length);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <label className="flex items-center gap-3 rounded-full border bg-card px-5 py-3 shadow-soft focus-within:ring-2 focus-within:ring-primary">
        <Search className="h-5 w-5 shrink-0 text-primary" />
        <input value={q} onChange={(event) => setQ(event.target.value)} aria-label="Search help" placeholder="Search: password, report, free…" className="min-w-0 flex-1 bg-transparent text-base outline-none" />
      </label>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {all.map((group) => {
          const on = topic === group.group && !term;
          return (
            <button key={group.group} type="button" aria-pressed={on} onClick={() => { setQ(""); setTopic(on ? "" : group.group); }} className={`flex items-center gap-2 rounded-2xl border p-3 text-left text-sm font-bold transition hover:-translate-y-0.5 hover:shadow-md ${on ? "border-primary bg-primary text-primary-foreground" : "bg-card"}`}>
              <group.icon className="h-5 w-5 shrink-0" /> {group.group}
            </button>
          );
        })}
      </div>
      {groups.map((group) => (
        <motion.section key={`${group.group}-${topic}`} initial={reduce ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
          <h2 className="font-display text-lg font-extrabold">{group.group}</h2>
          <FaqList items={group.items} />
        </motion.section>
      ))}
      {groups.length === 0 && <p role="status" className="mt-6 rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">No answer matches that. <Link href="/contact" className="font-bold text-primary underline">Ask us directly</Link></p>}
    </div>
  );
}
