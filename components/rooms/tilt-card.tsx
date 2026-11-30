"use client";
import { useRef } from "react";

// Leans toward the cursor and carries a soft light under it. Mouse only; touch stays flat.
export function TiltCard({ children, className = "", strength = 6 }: { children: React.ReactNode; className?: string; strength?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.transform = `perspective(1200px) rotateY(${(x - 0.5) * strength}deg) rotateX(${(0.5 - y) * strength}deg) translateY(-4px)`;
    el.style.setProperty("--lx", `${x * 100}%`);
    el.style.setProperty("--ly", `${y * 100}%`);
    el.style.setProperty("--lo", "1");
  };
  const leave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = "";
    el.style.setProperty("--lo", "0");
  };
  return (
    <div ref={ref} onPointerMove={move} onPointerLeave={leave} className={`group/tilt relative transition-transform duration-500 ease-out will-change-transform ${className}`}>
      {children}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--lo,0)] transition-opacity duration-500"
        style={{ background: "radial-gradient(420px circle at var(--lx,50%) var(--ly,50%), rgba(251,248,243,0.16), transparent 50%)" }}
      />
    </div>
  );
}
