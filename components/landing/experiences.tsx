"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

const ITEMS = [
  { name: "Restaurant & Bar", tag: "Dine", image: "/images/restaurant.jpg", text: "A coastal kitchen of local flavour and international plates, then sundowners at the bar." },
  { name: "The Spa", tag: "Restore", image: "/images/spa.jpg", text: "Treatments drawn from old coastal rituals, in rooms made for slowing down." },
  { name: "Pools", tag: "Swim", image: "/images/pools.jpg", text: "Clear water, long loungers and the afternoon sun doing very little in a hurry." },
  { name: "The Beach", tag: "Wander", image: "/images/beach-paradise.jpg", text: "White sand and the warm Indian Ocean, made for long and unhurried days." },
  { name: "Event Spaces", tag: "Gather", image: "/images/event-spaces.jpg", text: "Weddings, celebrations and meetings, set up and looked after down to the detail." },
  { name: "Recreation", tag: "Play", image: "/images/recreation.jpg", text: "Games, activities and days out for the whole party, from calm to lively." },
];

export function Experiences() {
  const [active, setActive] = useState(0);
  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <ol className="lg:col-span-7">
        {ITEMS.map((it, i) => {
          const on = i === active;
          return (
            <li key={it.name} data-reveal style={{ ["--d" as string]: `${i * 0.06}s` }} className="border-t border-sand-50/12 last:border-b">
              <Link
                href="/amenities"
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-5 outline-none sm:py-6"
              >
                <span className="font-sans text-[11px] font-semibold tabular-nums tracking-[0.2em] text-yellow-300">{String(i + 1).padStart(2, "0")}</span>
                <span
                  className={`font-serif text-[clamp(2.4rem,5.6vw,5.4rem)] leading-[0.95] tracking-[-0.02em] transition-all duration-500 ${
                    on ? "text-sand-50 lg:translate-x-2 lg:italic" : "text-sand-50 lg:text-sand-50/40 lg:group-hover:text-sand-50/80"
                  }`}
                >
                  {it.name}
                </span>
                <span className={`hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.35em] transition-colors sm:flex ${on ? "text-yellow-300" : "text-sand-50/35"}`}>
                  {it.tag}
                  <ArrowUpRight size={14} className={`transition-transform duration-500 ${on ? "rotate-45" : ""}`} />
                </span>
                <span className="col-start-2 col-span-2 block lg:hidden">
                  <span className="relative mt-4 block aspect-[16/10] overflow-hidden rounded-sm">
                    <Image src={it.image} alt={it.name} fill sizes="100vw" quality={70} className="object-cover" />
                  </span>
                  <span className="mt-3 block max-w-md text-sm leading-relaxed text-sand-100/70">{it.text}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-28">
          <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-navy-800">
            {ITEMS.map((it, i) => (
              <Image
                key={it.image}
                src={it.image}
                alt={it.name}
                fill
                sizes="40vw"
                quality={72}
                className={`object-cover transition-all duration-[1200ms] ease-out ${i === active ? "scale-100 opacity-100" : "scale-110 opacity-0"}`}
              />
            ))}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-yellow-300">
                {String(active + 1).padStart(2, "0")} / {String(ITEMS.length).padStart(2, "0")} · {ITEMS[active].tag}
              </p>
              <p key={active} className="fade-in mt-3 max-w-sm text-[15px] leading-relaxed text-sand-50/90" style={{ ["--d" as string]: "0s" }}>
                {ITEMS[active].text}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
