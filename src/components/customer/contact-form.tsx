"use client";

import { useState } from "react";
import { toast } from "@/components/shared/feedback";
import { Dropdown } from "@/components/shared/dropdown";
import { api } from "@/lib/client";
import { RingSpinner } from "@/components/shared/ring-spinner";

const SUBJECTS = ["Help with my account", "Report a listing or person", "Local Pros question", "Advertising or business", "Suggestion or feedback", "Something else"];
const input = "h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-2 focus:ring-primary/20";

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const clear = (key: string) => setErrors((current) => (current[key] ? { ...current, [key]: "" } : current));
  return (
    <form noValidate className="space-y-4" onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget; // React clears currentTarget once we await
      const data = new FormData(form);
      const found: Record<string, string> = {};
      if (String(data.get("name") || "").trim().length < 2) found.name = "Enter your name.";
      if (!/^\S+@\S+\.\S+$/.test(String(data.get("email") || "").trim())) found.email = "Enter a valid email address.";
      if (String(data.get("message") || "").trim().length < 10) found.message = "Write at least 10 characters.";
      setErrors(found);
      if (Object.keys(found).length) { form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus(); return; }
      setPending(true);
      // the subject leads the message, so the team sees what it is about without a new field on the server
      const message = `Subject: ${subject}\n\n${String(data.get("message") || "")}`;
      const result = await api("/api/contact", { method: "POST", body: JSON.stringify({ name: data.get("name"), email: data.get("email"), message, website: data.get("website") }) });
      setPending(false);
      if (!result.success) toast.error(result.message);
      else {
        toast.success(result.message);
        form.reset();
        setSubject(SUBJECTS[0]);
      }
    }}>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-sm font-medium">Your name <span className="text-danger">*</span></span><input name="name" autoComplete="name" aria-invalid={!!errors.name} onChange={() => clear("name")} className={`${input} ${errors.name ? "border-danger" : ""}`} />{errors.name && <span className="mt-1 block text-xs text-danger">{errors.name}</span>}</label>
        <label className="block"><span className="mb-1.5 block text-sm font-medium">Email <span className="text-danger">*</span></span><input name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} onChange={() => clear("email")} className={`${input} ${errors.email ? "border-danger" : ""}`} />{errors.email && <span className="mt-1 block text-xs text-danger">{errors.email}</span>}</label>
      </div>
      <div>
        <span className="mb-1.5 block text-sm font-medium">What is this about?</span>
        <Dropdown tall aria-label="What is this about?" value={subject} onChange={(event) => setSubject(event.target.value)}>
          {SUBJECTS.map((item) => <option key={item}>{item}</option>)}
        </Dropdown>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">Message <span className="text-danger">*</span></span>
        <textarea name="message" aria-invalid={!!errors.message} onChange={() => clear("message")} placeholder="Tell us what happened. For a listing, paste its link." className={`${input} min-h-32 py-2.5 ${errors.message ? "border-danger" : ""}`} />
        {errors.message ? <span className="mt-1 block text-xs text-danger">{errors.message}</span> : <span className="mt-1 block text-xs text-muted-foreground">At least 10 characters. We reply by email.</span>}
      </label>
      <button disabled={pending} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60 sm:w-auto">{pending && <RingSpinner className="h-4 w-4" />}{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
