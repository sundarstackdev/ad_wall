import type { Metadata } from "next";
import { InfoHero } from "@/components/customer/info-blocks";
import { FaqList } from "@/components/customer/faq-list";
import { ContactForm } from "@/components/customer/contact-form";
import { Reveal } from "@/components/customer/reveal";
import { CONTACT_POINTS, FAQ_GROUPS, PHOTO } from "@/components/customer/info-content";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <div>
      <InfoHero title="Talk to us" subtitle="A question about your account, a listing that worries you or an idea for your town? Write to the Town Port team." photo={PHOTO.telephone} crumb="Contact" />
      <div className="mx-auto grid max-w-5xl items-start gap-5 px-4 py-6 lg:grid-cols-2">
        <div className="divide-y border-y">
          {CONTACT_POINTS.map((point, index) => (
            <Reveal key={point.title} delay={index * 0.05}>
              <div className="group flex gap-4 py-4">
                <span className="bg-aurora grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white transition-transform group-hover:-rotate-6 group-hover:scale-110"><point.icon className="h-5 w-5" /></span>
                <div><h2 className="font-display font-extrabold">{point.title}</h2><p className="mt-0.5 text-sm leading-6 text-muted-foreground">{point.text}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.1}>
          <div className="brand-band rounded-3xl border p-5 shadow-soft sm:p-7">
            <h2 className="mb-3 font-display text-xl font-extrabold">Send a message</h2>
            <ContactForm />
          </div>
        </Reveal>
      </div>
      <section className="mx-auto max-w-3xl px-4 pb-10">
        <h2 className="text-center font-display text-2xl font-extrabold sm:text-3xl">Quick answers before you write</h2>
        <FaqList items={FAQ_GROUPS.flatMap((group) => group.items.slice(0, 1))} />
      </section>
    </div>
  );
}
