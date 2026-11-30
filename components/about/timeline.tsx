"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Milestone = { year: string; title: string; text: string; image: string };

// A giant year pinned on the left that rolls over as each chapter on the right
// passes the middle of the screen. On phones the year sits above each chapter instead.
export function Timeline({ items }: { items: Milestone[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="hidden lg:col-span-5 lg:block">
        <div className="sticky top-24 flex h-[calc(100svh-8rem)] flex-col justify-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-yellow-300">
            {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
          </p>
          <div className="relative mt-4 h-[0.82em] overflow-hidden font-serif text-[clamp(7rem,15vw,16rem)] leading-[0.82] tracking-[-0.06em]">
            {items.map((m, i) => (
              <span
                key={m.year}
                aria-hidden={i !== active}
                className="absolute inset-0 block transition-transform duration-[900ms] ease-[cubic-bezier(0.77,0,0.18,1)]"
                style={{ transform: `translate3d(0, ${(i - active) * 105}%, 0)` }}
              >
                <span className={i % 2 ? "italic text-yellow-300" : "text-sand-50"}>{m.year}</span>
              </span>
            ))}
          </div>
          <div className="mt-8 flex gap-2">
            {items.map((m, i) => (
              <span key={m.year} className={`h-[3px] rounded-full transition-all duration-700 ${i === active ? "w-12 bg-yellow-300" : "w-4 bg-sand-50/20"}`} />
            ))}
          </div>
        </div>
      </div>

      <ol className="space-y-24 lg:col-span-7 lg:space-y-[28vh] lg:py-[18vh]">
        {items.map((m, i) => (
          <li
            key={m.year}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-i={i}
            className={`transition-opacity duration-700 ${i === active ? "lg:opacity-100" : "lg:opacity-30"}`}
          >
            <p className="font-serif text-[clamp(4.5rem,20vw,7rem)] italic leading-none tracking-[-0.05em] text-yellow-300 lg:hidden">{m.year}</p>
            <div className="group relative mt-4 aspect-[16/10] overflow-hidden rounded-sm lg:mt-0">
              <Image src={m.image} alt={m.title} fill sizes="(min-width:1024px) 55vw, 100vw" quality={70} className="object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_1.2fr] sm:gap-10">
              <h3 className="font-serif text-[clamp(2.2rem,3.4vw,3.4rem)] leading-[0.95] tracking-[-0.02em] text-sand-50">{m.title}</h3>
              <p className="text-[15px] leading-relaxed text-sand-100/70">{m.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
