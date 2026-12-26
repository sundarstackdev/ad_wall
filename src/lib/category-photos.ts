/** The default picture for each starter category (Unsplash). Used when a category has no cover photo uploaded. */
export const CATEGORY_PHOTOS: Record<string, string> = {
  vehicles: "1503376780353-7e6692767b70",
  "for-rent": "1522708323590-d24dbb6b0267",
  pets: "1514888286974-6c03e2ca1dba",
  "items-for-sale": "1555041469-a586c61ea9bc",
  services: "1504148455328-c376907d081c",
  "real-estate": "1564013799919-ab600027ffc6",
  community: "1529156069898-49953e39b3ac",
  jobs: "1521737711867-e3b97375f902",
  "local-pros": "1621905251189-08b45d6a269e",
};

export const categoryPhotoUrl = (slug: string, width: number) =>
  CATEGORY_PHOTOS[slug] ? `https://images.unsplash.com/photo-${CATEGORY_PHOTOS[slug]}?auto=format&fit=crop&w=${width}&q=70` : "";
