"use client";

import { ChapterBar, Chapter, Closing, InfoHero, PhotoCredits, Split } from "@/components/customer/info-blocks";
import { INFO } from "@/components/customer/info-content";

/** About, Safety, Privacy and Terms: photo opening, quick facts, two-sided summary, then chapters. */
export function InfoView({ slug, note }: { slug: keyof typeof INFO; note?: string }) {
  const doc = INFO[slug];
  return (
    <div>
      <InfoHero title={doc.title} subtitle={doc.subtitle} photo={doc.photo} crumb={doc.title} facts={doc.facts} />
      {note && <p className="mx-auto max-w-3xl whitespace-pre-wrap px-4 pt-6 text-center leading-8 text-muted-foreground">{note}</p>}
      <Split split={doc.split} />
      {/* the bar belongs to the chapters, so it leaves the screen with them */}
      <div>
        <ChapterBar sections={doc.sections} />
        {doc.sections.map((section, index) => <Chapter key={section.id} section={section} flip={index % 2 === 1} />)}
      </div>
      <Closing cta={doc.cta} />
      <PhotoCredits photos={[doc.photo, ...doc.sections.map((section) => section.photo)]} />
    </div>
  );
}
