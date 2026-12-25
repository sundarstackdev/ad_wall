import type { Metadata } from "next";
import { dbConnect } from "@/lib/db";
import { Location } from "@/models/Catalog";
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
      // the same town can be listed twice in the admin data; show it once
      if (!all[row.state].some((item) => item.city.toLowerCase() === row.city.toLowerCase())) all[row.state].push({ city: row.city, slug: row.slug });
      return all;
    }, {});
  } catch {
    groups = {};
  }
  return <CityFinder groups={groups} />;
}
