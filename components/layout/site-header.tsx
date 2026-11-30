"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useUserRole } from "@/context/user-role";

const NAV = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Amenities", href: "/amenities" },
  { name: "Rooms", href: "/rooms" },
  { name: "Reservations", href: "/reservations" },
  { name: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  // Pages with a full-screen photo hero get the clear, floating header
  const isHome = pathname === "/" || pathname === "/amenities";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAdmin, isLoading } = useUserRole();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Over the home hero the header floats clear; everywhere else (and once you scroll) it is frosted navy.
  const clear = isHome && !scrolled && !open;

  return (
    <>
    <header
      className={`${isHome ? "fixed" : "sticky"} top-0 inset-x-0 z-50 transition-all duration-500 ${
        clear ? "bg-transparent" : "bg-navy-900/85 backdrop-blur-xl shadow-[0_10px_40px_-20px_rgba(0,0,0,0.6)]"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className={`flex items-center justify-between transition-all duration-500 ${clear ? "h-24" : "h-18"}`}>
          <Link href="/" className="group flex items-center gap-3 text-sand-50" aria-label="La Safari Hotel, home">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-sand-300/50 bg-yellow-700/90 font-serif text-lg italic text-sand-50 transition-transform duration-500 group-hover:rotate-[8deg]">
              LS
            </span>
            <span className="leading-none">
              <span className="block font-serif text-2xl tracking-tight">La Safari</span>
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.32em] text-sand-300">Hotel · Mombasa</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            {NAV.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group relative px-3.5 py-2 text-sm font-medium transition-colors ${active ? "text-sand-50" : "text-sand-100/75 hover:text-sand-50"}`}
                >
                  {item.name}
                  <span
                    className={`absolute inset-x-3.5 -bottom-0.5 h-px origin-left bg-yellow-300 transition-transform duration-500 ${
                      active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <SignedIn>
              {isAdmin && !isLoading && (
                <Link href="/admin" className="hidden rounded-full border border-sand-100/30 px-4 py-2 text-sm text-sand-50 transition hover:bg-sand-50/10 sm:inline-flex">
                  Dashboard
                </Link>
              )}
              <UserButton afterSignOutUrl="/" appearance={{ elements: { userButtonAvatarBox: "w-9 h-9 ring-2 ring-sand-300/40" } }} />
            </SignedIn>
            <SignedOut>
              <Link href="/sign-in" className="hidden text-sm font-medium text-sand-100/80 transition hover:text-sand-50 sm:inline-flex">
                Log in
              </Link>
            </SignedOut>
            <Link
              href="/reservations"
              className="hidden rounded-full bg-yellow-600 px-5 py-2.5 text-sm font-semibold text-sand-50 shadow-[0_10px_30px_-10px_rgba(143,93,58,0.8)] transition hover:-translate-y-0.5 hover:bg-yellow-500 sm:inline-flex"
            >
              Book a stay
            </Link>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-sand-100/25 text-sand-50 transition hover:bg-sand-50/10 lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>
    </header>

      {/* Outside the header: its backdrop blur would otherwise trap this fixed overlay inside it */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-x-0 bottom-0 top-[72px] z-[45] overflow-y-auto bg-navy-950 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <nav className="mx-auto flex max-w-7xl flex-col px-6 pb-10 pt-6" aria-label="Mobile">
              {NAV.map((item, i) => (
                <motion.div key={item.href} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i + 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                  <Link href={item.href} className="flex items-baseline justify-between border-b border-sand-50/10 py-4 font-serif text-4xl text-sand-50">
                    {item.name}
                    <span className="font-sans text-xs tracking-[0.3em] text-sand-300">{String(i + 1).padStart(2, "0")}</span>
                  </Link>
                </motion.div>
              ))}
              <div className="mt-8 grid grid-cols-2 gap-3">
                <SignedOut>
                  <Link href="/sign-in" className="rounded-full border border-sand-50/25 py-3 text-center text-sand-50">
                    Log in
                  </Link>
                  <Link href="/sign-up" className="rounded-full border border-sand-50/25 py-3 text-center text-sand-50">
                    Sign up
                  </Link>
                </SignedOut>
                {isAdmin && !isLoading && (
                  <Link href="/admin" className="col-span-2 rounded-full border border-sand-50/25 py-3 text-center text-sand-50">
                    Dashboard
                  </Link>
                )}
                <Link href="/reservations" className="col-span-2 rounded-full bg-yellow-600 py-3.5 text-center font-semibold text-sand-50">
                  Book a stay
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
