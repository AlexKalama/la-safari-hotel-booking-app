"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Chapter = { name: string; tag: string; image: string; text: string; note: string };

// On large screens the section pins and the chapters travel sideways as you scroll down.
// On phones and tablets they simply stack. One rAF-throttled scroll handler, no libraries.
export function Chapters({ items }: { items: Chapter[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      const w = wrap.current;
      const t = track.current;
      if (!w || !t) return;
      if (!mq.matches) {
        t.style.transform = "";
        if (ghost.current) ghost.current.style.transform = "";
        return;
      }
      const r = w.getBoundingClientRect();
      const total = w.offsetHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      const dist = t.scrollWidth - window.innerWidth;
      t.style.transform = `translate3d(${-p * dist}px,0,0)`;
      if (ghost.current) ghost.current.style.transform = `translate3d(${-p * dist * 0.35}px,0,0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      // the chapter whose centre is closest to the middle of the screen (panel 0 is the intro)
      const x = p * dist;
      const mid = window.innerWidth / 2;
      let best = 0;
      let bestGap = Infinity;
      Array.from(t.children).forEach((el, k) => {
        if (k === 0) return;
        const e = el as HTMLElement;
        const gap = Math.abs(e.offsetLeft + e.offsetWidth / 2 - x - mid);
        if (gap < bestGap) {
          bestGap = gap;
          best = k - 1;
        }
      });
      setIdx(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    mq.addEventListener("change", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      mq.removeEventListener("change", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [items.length]);

  return (
    <div ref={wrap} className="relative lg:h-[640vh]">
      <div className="relative overflow-hidden lg:sticky lg:top-0 lg:h-screen">
        {/* slow giant word behind the chapters */}
        <div aria-hidden ref={ghost} className="pointer-events-none absolute inset-y-0 left-0 hidden items-center will-change-transform lg:flex">
          <span className="outline-sand whitespace-nowrap font-serif text-[34vh] italic leading-none opacity-[0.12]">Pwani · Karibu · Pwani · Karibu</span>
        </div>

        <div ref={track} className="relative flex flex-col will-change-transform lg:h-full lg:w-max lg:flex-row">
          {/* intro panel */}
          <div className="flex shrink-0 flex-col justify-center px-5 pb-6 pt-20 sm:px-8 lg:h-full lg:w-[52vw] lg:px-[6vw] lg:pt-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-yellow-300">(02) — The amenities</p>
            <h2 className="mt-6 font-serif text-[clamp(3.4rem,8vw,9rem)] leading-[0.86] tracking-[-0.04em] text-sand-50">
              Seven ways
              <br />
              to <em className="text-yellow-300">slow</em> down.
            </h2>
            <p className="mt-8 hidden items-center gap-4 text-[10px] font-semibold uppercase tracking-[0.38em] text-sand-100/60 lg:flex">
              Keep scrolling <span className="h-px w-16 bg-yellow-300/70" /> →
            </p>
          </div>

          {items.map((c, i) => (
            <article
              key={c.name}
              className="relative flex shrink-0 flex-col gap-6 border-t border-sand-50/10 px-5 py-14 sm:px-8 lg:h-full lg:w-[82vw] lg:flex-row lg:items-center lg:gap-[4vw] lg:border-l lg:border-t-0 lg:px-[4vw] lg:py-0 xl:w-[72vw]"
            >
              <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-sm bg-navy-800 lg:aspect-auto lg:h-[64vh] lg:w-[38vw] ${i % 2 ? "lg:mt-[10vh]" : "lg:-mt-[8vh]"}`}>
                <Image
                  src={c.image}
                  alt={c.name}
                  fill
                  sizes="(min-width:1024px) 38vw, 100vw"
                  quality={72}
                  className={`object-cover transition-transform duration-[1600ms] ease-out ${i === idx ? "lg:scale-100" : "lg:scale-110"}`}
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/50 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-navy-950/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-sand-50 backdrop-blur">
                  {c.tag}
                </span>
              </div>
              <div className="lg:max-w-[26vw]">
                <p className="outline-sand font-serif text-[clamp(4.5rem,16vh,11rem)] italic leading-[0.8]">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 font-serif text-[clamp(2.6rem,4.6vw,5.2rem)] leading-[0.92] tracking-[-0.03em] text-sand-50">{c.name}</h3>
                <p className="mt-5 max-w-md text-[15px] leading-relaxed text-sand-100/75">{c.text}</p>
                <p className="mt-6 border-t border-sand-50/15 pt-4 text-[10px] font-semibold uppercase tracking-[0.35em] text-yellow-300">{c.note}</p>
              </div>
            </article>
          ))}
        </div>

        {/* progress */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden px-[4vw] pb-8 lg:block">
          <div className="flex items-center gap-6 text-[10px] font-semibold uppercase tracking-[0.38em] text-sand-100/70">
            <span className="tabular-nums text-yellow-300">
              {String(idx + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </span>
            <span className="relative h-px flex-1 bg-sand-50/15">
              <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-yellow-300" />
            </span>
            <span className="w-40 text-right">{items[idx].name}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
