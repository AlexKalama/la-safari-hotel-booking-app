"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

type Item = { id: string; name: string; image: string; capacity: number; price: string; href: string; tag: string };

// Every room in one typographic list: hover a name and its photo slides in alongside.
export function RoomIndex({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  if (!items.length) return null;
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <ol className="lg:col-span-7">
        {items.map((it, i) => {
          const on = i === active;
          return (
            <li key={it.id} data-reveal style={{ ["--d" as string]: `${i * 0.05}s` }} className="border-t border-sand-50/12 last:border-b">
              <Link
                href={it.href}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-5 outline-none sm:py-6"
              >
                <span className="text-[11px] font-semibold tabular-nums tracking-[0.2em] text-yellow-300">{String(i + 1).padStart(2, "0")}</span>
                <span
                  className={`font-serif text-[clamp(2.2rem,4.6vw,4.6rem)] leading-[0.95] tracking-[-0.02em] transition-all duration-500 ${
                    on ? "text-sand-50 lg:translate-x-2 lg:italic" : "text-sand-50 lg:text-sand-50/40 lg:group-hover:text-sand-50/80"
                  }`}
                >
                  {it.name}
                </span>
                <span className={`flex items-center gap-2 text-right text-[10px] font-semibold uppercase tracking-[0.3em] transition-colors ${on ? "text-yellow-300" : "text-sand-50/40"}`}>
                  <span className="hidden sm:inline">{it.price}</span>
                  <ArrowUpRight size={14} className={`transition-transform duration-500 ${on ? "rotate-45" : ""}`} />
                </span>
                <span className="col-span-2 col-start-2 mt-1 block text-[12px] text-sand-100/50 sm:hidden">
                  {it.price} · sleeps {it.capacity}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-navy-800">
            {items.map((it, i) => (
              <Image
                key={it.id}
                src={it.image}
                alt={it.name}
                fill
                sizes="40vw"
                quality={70}
                className={`object-cover transition-all duration-[1200ms] ease-out ${i === active ? "scale-100 opacity-100" : "scale-110 opacity-0"}`}
              />
            ))}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/85 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-yellow-300">
                  {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} · {items[active].tag}
                </p>
                <p key={active} className="fade-in mt-3 font-serif text-4xl text-sand-50" style={{ ["--d" as string]: "0s" }}>
                  {items[active].name}
                </p>
              </div>
              <p className="text-right font-serif leading-none text-sand-50">
                <span className="block text-6xl italic text-yellow-300">{items[active].capacity}</span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-sand-100/70">guests</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
