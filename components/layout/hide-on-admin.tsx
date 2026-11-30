"use client";
import { usePathname } from "next/navigation";

// The admin dashboard has its own chrome, so the public footer steps aside there.
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  return (usePathname() ?? "").startsWith("/admin") ? null : <>{children}</>;
}
