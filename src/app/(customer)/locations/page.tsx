import type { Metadata } from "next";
import { dbConnect } from "@/lib/db";
import { Location } from "@/models/Catalog";
import { InfoHero } from "@/components/customer/info-blocks";
import { PHOTO } from "@/components/customer/info-content";
import { TownGuide } from "@/components/customer/town-guide";
import { CityFinder } from "@/components/customer/city-finder";

export const revalidate = 300;
export const metadata: Metadata = { title: "Locations", alternates: { canonical: "/locations" } };

export default async function LocationsPage() {
  let groups: Record<string, { city: string; slug: string }[]> = {};
  try {
    await dbConnect();
    const rows = await Location.find({ isActive: true }).sort({ state: 1, city: 1 }).lean();
    groups = rows.reduce<Record<string, { city: string; slug: string }[]>>((all, row) => {
      all[row.state] = all[row.state] || [];
      all[row.state].push({ city: row.city, slug: row.slug });
      return all;
    }, {});
  } catch {
    groups = {};
  }
  return (
    <div>
      <InfoHero title="Find your town" subtitle="Town Port is arranged around places. Pick yours to see ads and skilled people close to you." photo={PHOTO.map} crumb="Locations" />
      <CityFinder groups={groups} />
      <TownGuide />
    </div>
  );
}
