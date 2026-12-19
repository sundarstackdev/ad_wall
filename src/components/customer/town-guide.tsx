"use client";

import { Megaphone, Search, Wrench } from "lucide-react";
import { Chapter, Closing } from "@/components/customer/info-blocks";
import { PHOTO } from "@/components/customer/info-content";

/** What choosing a town does, shown under the town list. */
export function TownGuide() {
  return (
    <>
      <Chapter flip={false} section={{ id: "search", nav: "Searching", icon: Search, title: "Why your town matters", photo: PHOTO.market, body: "A good deal is only good if you can reach it. Choosing a town keeps results to places you can visit, so you can see an item before you pay for it.", points: [
        { t: "See it in person", d: "Meet the seller and check the item yourself." },
        { t: "Save on transport", d: "Collect furniture or appliances without long-distance charges." },
        { t: "Deal with neighbours", d: "Meeting again is easy if you have a question." },
      ] }} />
      <Chapter flip section={{ id: "posting", nav: "Posting", icon: Megaphone, title: "Posting in the right place", photo: PHOTO.posting, body: "Buyers filter by town, so the town you choose decides who finds your ad.", points: [
        { t: "Pick where the item is", d: "Use the town where a buyer would collect it." },
        { t: "Mention the area", d: "A landmark or neighbourhood in the description helps." },
        { t: "Town missing?", d: "Send us its name and state from the Contact page." },
      ] }} />
      <Chapter flip={false} section={{ id: "pros", nav: "Local Pros", icon: Wrench, title: "Skilled help near you", photo: PHOTO.pros, body: "Local Pros are listed by town too, so the people you find are close enough to come round.", points: [
        { t: "Filter by trade", d: "Plumbers, electricians, drivers, cooks and more." },
        { t: "Call directly", d: "Phone or WhatsApp the person, with no commission." },
        { t: "List yourself", d: "Add your trade and town for free." },
      ] }} />
      <Closing cta={{ title: "Selling something in your town?", text: "Post it free and reach people nearby.", href: "/post", label: "Post a free ad" }} />
    </>
  );
}
