"use client";
import { useEffect } from "react";

// One small script for the whole landing page: reveals elements as they enter the
// viewport, and feeds the hero its scroll position for the parallax (CSS does the rest).
export function ScrollFx() {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("reveal-ready");

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    const hero = document.querySelector<HTMLElement>("[data-hero]");
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        if (hero && y < window.innerHeight * 1.3) hero.style.setProperty("--sy", String(y));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      root.classList.remove("reveal-ready");
    };
  }, []);
  return null;
}
