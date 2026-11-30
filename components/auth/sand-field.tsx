"use client";
import { useEffect, useRef } from "react";

// A field of sand grains on navy that parts around the cursor (or finger) and drifts
// back like the tide. Canvas 2D, one loop, paused when the tab is hidden.
export function SandField({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let dots: { x: number; y: number; ox: number; oy: number; vx: number; vy: number }[] = [];
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
    let raf = 0;
    let t = 0;

    const build = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = w < 640 ? 20 : 24;
      dots = [];
      for (let y = gap / 2; y < h; y += gap) {
        // offset every other row: a woven, basket-like grid
        const shift = Math.round(y / gap) % 2 ? gap / 2 : 0;
        for (let x = gap / 2 + shift; x < w; x += gap) dots.push({ x, y, ox: x, oy: y, vx: 0, vy: 0 });
      }
    };

    const draw = () => {
      t += 0.012;
      // ease the pointer so the ripple trails the hand a little
      mouse.x += (mouse.tx - mouse.x) * 0.14;
      mouse.y += (mouse.ty - mouse.y) * 0.14;
      // with no pointer, a slow tide sweeps across on its own
      const px = mouse.active ? mouse.x : w * (0.5 + 0.38 * Math.sin(t * 0.7));
      const py = mouse.active ? mouse.y : h * (0.5 + 0.3 * Math.cos(t * 0.53));
      const R = Math.min(220, Math.max(140, w * 0.16));

      ctx.clearRect(0, 0, w, h);
      for (const d of dots) {
        const dx = d.x - px;
        const dy = d.y - py;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < R) {
          const f = (1 - dist / R) ** 2 * 2.4;
          d.vx += (dx / dist) * f;
          d.vy += (dy / dist) * f;
        }
        // spring home, with damping
        d.vx += (d.ox - d.x) * 0.05;
        d.vy += (d.oy - d.y) * 0.05;
        d.vx *= 0.82;
        d.vy *= 0.82;
        d.x += d.vx;
        d.y += d.vy;

        const near = Math.max(0, 1 - dist / (R * 1.25));
        const moved = Math.min(1, Math.hypot(d.x - d.ox, d.y - d.oy) / 18);
        const size = 0.8 + near * 1.9;
        // sand at rest, warming to cinnamon near the hand
        const r = Math.round(215 - near * 47);
        const g = Math.round(191 - near * 75);
        const b = Math.round(157 - near * 81);
        ctx.fillStyle = `rgba(${r},${g},${b},${0.16 + near * 0.6 + moved * 0.2})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, size, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    const toLocal = (cx: number, cy: number) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = cx - r.left;
      mouse.ty = cy - r.top;
      if (!mouse.active) {
        mouse.x = mouse.tx;
        mouse.y = mouse.ty;
      }
      mouse.active = true;
      canvas.parentElement?.style.setProperty("--mx", `${mouse.tx}px`);
      canvas.parentElement?.style.setProperty("--my", `${mouse.ty}px`);
    };
    const onMove = (e: PointerEvent) => toLocal(e.clientX, e.clientY);
    const onLeave = () => (mouse.active = false);
    let onScreen = true;
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && onScreen && !reduce) raf = requestAnimationFrame(draw);
    };
    // stop drawing while the field is scrolled out of view
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      onVis();
    });

    build();
    if (reduce) {
      // one still frame
      mouse.active = false;
      draw();
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(draw);
    }
    const ro = new ResizeObserver(build);
    ro.observe(canvas);
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
