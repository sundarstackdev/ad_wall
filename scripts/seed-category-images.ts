/**
 * Gives every category an icon image and a cover photo, so the admin list and the home page show real pictures.
 * Additive and safe to repeat: it only fills a field that is still empty and never overwrites an uploaded image.
 *   npx tsx scripts/seed-category-images.ts
 */
import { config } from "dotenv";
import { mkdirSync, writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

config({ path: ".env.local" });
config();

async function main() {
  const { dbConnect } = await import("../src/lib/db");
  const { Category } = await import("../src/models/Catalog");
  const { lookOf } = await import("../src/components/customer/category-looks");
  const { categoryPhotoUrl } = await import("../src/lib/category-photos");
  await dbConnect();
  mkdirSync("public/category-icons", { recursive: true });
  const categories = await Category.find().lean();
  for (const category of categories) {
    const set: Record<string, string> = {};
    if (!category.iconImage) {
      const Icon = lookOf(category.slug).icon;
      const svg = renderToStaticMarkup(createElement(Icon, { size: 48, color: "#23399a", strokeWidth: 1.75 }));
      writeFileSync(`public/category-icons/${category.slug}.svg`, svg);
      set.iconImage = `/category-icons/${category.slug}.svg`;
    }
    const photo = categoryPhotoUrl(category.slug, 1100);
    if (!category.image && photo) set.image = photo;
    if (Object.keys(set).length) await Category.updateOne({ _id: category._id }, { $set: set });
    console.log(category.slug.padEnd(16), Object.keys(set).join(", ") || "already set");
  }
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
