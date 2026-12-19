"use client";

import { BadgeCheck, Clock, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/shared/whatsapp-icon";
import { TRADES } from "@/lib/trades";

const photo = (url: string) => `${url}?auto=format&fit=crop&w=420&q=60`;
const unsplash = (id: string) => photo(`https://images.unsplash.com/photo-${id}`);
const pro = (slug: string) => photo(TRADES.find((item) => item.slug === slug)?.image || TRADES[0].image);

type Tile =
  | { kind: "ad"; image: string; label: string; title: string; price: string }
  | { kind: "pro"; image: string; label: string; title: string; area: string };

// Sample notices for the backdrop only: they are decoration, not live listings.
const ADS: Tile[] = [
  { kind: "ad", image: unsplash("1503376780353-7e6692767b70"), label: "Vehicles", title: "Sedan, single owner", price: "₹6,40,000" },
  { kind: "ad", image: unsplash("1560518883-ce09059eeffa"), label: "Real Estate", title: "3 BHK villa near the beach", price: "₹72,00,000" },
  { kind: "ad", image: unsplash("1505740420928-5e560c06d30e"), label: "Items for Sale", title: "Wireless headphones", price: "₹3,499" },
  { kind: "ad", image: unsplash("1522708323590-d24dbb6b0267"), label: "For Rent", title: "2 rooms with parking", price: "₹8,500 a month" },
  { kind: "ad", image: unsplash("1514888286974-6c03e2ca1dba"), label: "Pets", title: "Kitten looking for a home", price: "Free" },
  { kind: "ad", image: unsplash("1542291026-7eec264c27ff"), label: "Items for Sale", title: "Running shoes, new", price: "₹1,999" },
  { kind: "ad", image: unsplash("1558981403-c5f9899a28bc"), label: "Vehicles", title: "Bike in good condition", price: "₹48,000" },
  { kind: "ad", image: unsplash("1555041469-a586c61ea9bc"), label: "Items for Sale", title: "Three seater sofa", price: "₹12,000" },
];

const PROS: Tile[] = [
  { kind: "pro", image: pro("plumber"), label: "Local Pro", title: "Plumber", area: "Lawspet" },
  { kind: "pro", image: pro("electrician"), label: "Local Pro", title: "Electrician", area: "Muthialpet" },
  { kind: "pro", image: pro("carpenter"), label: "Local Pro", title: "Carpenter", area: "Villianur" },
  { kind: "pro", image: pro("painter"), label: "Local Pro", title: "Painter", area: "Reddiarpalayam" },
  { kind: "pro", image: pro("mason"), label: "Local Pro", title: "Mason", area: "Kalapet" },
  { kind: "pro", image: pro("mechanic"), label: "Local Pro", title: "Mechanic", area: "Ariyankuppam" },
  { kind: "pro", image: pro("driver"), label: "Local Pro", title: "Driver", area: "White Town" },
  { kind: "pro", image: pro("ac-appliance-repair"), label: "Local Pro", title: "AC repair", area: "Mudaliarpet" },
];

/** Column `n` gets its own mix, so ads and people alternate and neighbours never match. */
const column = (n: number) => [0, 1, 2, 3].map((i) => ((n + i) % 2 ? PROS : ADS)[(n * 3 + i) % 8]);

const STATUS = [
  { text: "Approved", icon: BadgeCheck, tone: "bg-emerald-600" },
  { text: "Waiting for review", icon: Clock, tone: "bg-amber-600" },
  { text: "Verified", icon: BadgeCheck, tone: "bg-blue-600" },
];

function Card({ tile, status }: { tile: Tile; status?: (typeof STATUS)[number] }) {
  return (
    <div className="pb-4">
      <div className="overflow-hidden rounded-2xl bg-white text-slate-900">
        <div className="relative">
          <img src={tile.image} alt="" decoding="async" draggable={false} className="aspect-[4/3] w-full bg-slate-200 object-cover" />
          {status && <span className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-white ${status.tone}`}><status.icon className="h-3 w-3" /> {status.text}</span>}
        </div>
        <div className="p-3">
          <p className="text-[11px] font-bold text-[#E8620C]">{tile.label}</p>
          <p className="truncate text-sm font-extrabold">{tile.title}</p>
          {tile.kind === "ad" ? (
            <p className="mt-0.5 text-base font-black text-[#23399a]">{tile.price}</p>
          ) : (
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-1 text-xs font-medium text-slate-500"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{tile.area}</span></span>
              <span className="flex shrink-0 gap-1">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#23399a] text-white"><Phone className="h-3.5 w-3.5" /></span>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#25D366] text-white"><WhatsAppIcon className="h-3.5 w-3.5" /></span>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Which columns show at each screen width. */
const SHOW = ["", "", "hidden sm:block", "hidden lg:block", "hidden xl:block", "hidden xl:block"];

/** Full-screen wall of ads and local pros drifting behind the sign-in card. Admins see review statuses on it. */
export function AuthBackdrop({ admin }: { admin: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden" style={{ backgroundColor: admin ? "#0a2b27" : "#101c55" }}>
      <div className="absolute -inset-x-[12%] -inset-y-[22%] grid -rotate-6 grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {SHOW.map((show, n) => (
          <div key={n} className={`min-h-0 ${show}`}>
            {/* the list is doubled so sliding by half of it loops without a jump */}
            <div className="auth-drift" style={{ animationDuration: `${52 + (n % 3) * 14}s`, animationDirection: n % 2 ? "reverse" : "normal" }}>
              {[...column(n), ...column(n)].map((tile, i) => <Card key={i} tile={tile} status={admin ? STATUS[(n + (i % 4)) % STATUS.length] : undefined} />)}
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-0" style={{ background: admin ? "radial-gradient(75% 80% at 50% 50%, rgba(8,38,34,.55), rgba(8,38,34,.88))" : "radial-gradient(75% 80% at 50% 50%, rgba(16,28,85,.48), rgba(16,28,85,.86))" }} />
    </div>
  );
}
