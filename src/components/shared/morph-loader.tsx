import { BriefcaseBusiness, HardHat, MapPin, Megaphone, Search, Wrench } from "lucide-react";
import type { ReactNode } from "react";

const NAVY = "#23399a";
const ORANGE = "#e8620c";
const STEP = 1; // seconds each picture stays before it turns into the next

/**
 * Site loader. A tinted badge keeps turning into things the site is about
 * (announce, local pro, place, find, tools, jobs) while a comet-tail arc circles it.
 * Pure CSS, so it also works inside server-rendered loading screens. Reduced motion shows one still picture.
 */
export function MorphLoader({ size = 80, className = "" }: { size?: number; className?: string }) {
  const icon = Math.round(size * 0.42);
  const t = size >= 60 ? 3.5 : 2.5; // ring thickness
  const ring = `radial-gradient(farthest-side, transparent calc(100% - ${t}px), #000 calc(100% - ${t - 0.5}px))`;
  const items: { key: string; color: string; node: ReactNode }[] = [
    { key: "ads", color: ORANGE, node: <Megaphone className="h-full w-full" strokeWidth={2.1} /> },
    { key: "pro", color: NAVY, node: <HardHat className="h-full w-full" strokeWidth={2.1} /> },
    { key: "place", color: ORANGE, node: <MapPin className="h-full w-full" strokeWidth={2.1} /> },
    { key: "find", color: NAVY, node: <Search className="h-full w-full" strokeWidth={2.3} /> },
    { key: "tools", color: ORANGE, node: <Wrench className="h-full w-full" strokeWidth={2.1} /> },
    { key: "jobs", color: NAVY, node: <BriefcaseBusiness className="h-full w-full" strokeWidth={2.1} /> },
  ];
  const cycle = items.length * STEP;
  return (
    <span aria-hidden className={`relative inline-grid shrink-0 place-items-center ${className}`} style={{ width: size, height: size }}>
      <span className="absolute inset-0 rounded-full bg-primary/10 animate-[halo_2.4s_ease-out_infinite] motion-reduce:animate-none" />
      <span className="absolute inset-0 rounded-full border border-primary/10 bg-card shadow-[0_6px_18px_-8px_rgba(35,57,154,0.45)]" />
      <span
        className="absolute inset-0 animate-[spin_1.1s_linear_infinite] rounded-full motion-reduce:animate-[spin_6s_linear_infinite]"
        style={{ background: `conic-gradient(from 0deg, rgba(232,98,12,0) 0deg, ${ORANGE} 320deg, ${ORANGE} 360deg)`, WebkitMask: ring, mask: ring }}
      />
      <span className="relative grid place-items-center" style={{ width: size - t * 2 - 4, height: size - t * 2 - 4 }}>
        {items.map((item, index) => (
          <span
            key={item.key}
            className="absolute inset-0 grid place-items-center opacity-0 motion-reduce:animate-none motion-reduce:first:opacity-100"
            style={{ animation: `morph ${cycle}s ease-in-out ${index * STEP}s infinite both`, color: item.color }}
          >
            <span className="absolute inset-[6%] rounded-full" style={{ background: item.color, opacity: 0.1 }} />
            <span className="relative" style={{ width: icon, height: icon }}>{item.node}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
