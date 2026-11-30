import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

const EXPLORE = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Amenities", href: "/amenities" },
  { name: "Rooms", href: "/rooms" },
];
const PLAN = [
  { name: "Reservations", href: "/reservations" },
  { name: "Contact", href: "/contact" },
  { name: "Log in", href: "/sign-in" },
  { name: "Create account", href: "/sign-up" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-navy-950 text-sand-100">
      <div className="carved opacity-50" />
      <div className="mx-auto max-w-[96rem] px-5 pt-20 sm:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className={`${label} text-yellow-300`}>La Safari Hotel</p>
            <p className="mt-5 max-w-md font-serif text-[clamp(2rem,3.4vw,3rem)] leading-[1.05] text-sand-50">
              A white house on the Swahili coast. <em className="text-yellow-300">Karibu.</em>
            </p>
            <Link
              href="/reservations"
              className="group mt-8 inline-flex items-center gap-2 border-b border-yellow-300/60 pb-1 text-sm font-semibold text-sand-50 transition hover:border-sand-50"
            >
              Book your stay
              <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>

          <nav className="md:col-span-2 md:col-start-7" aria-label="Explore">
            <p className={`${label} text-sand-100/45`}>Explore</p>
            <ul className="mt-5 space-y-2.5">
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[15px] text-sand-100/80 transition hover:text-sand-50">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav className="md:col-span-2" aria-label="Plan">
            <p className={`${label} text-sand-100/45`}>Plan</p>
            <ul className="mt-5 space-y-2.5">
              {PLAN.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[15px] text-sand-100/80 transition hover:text-sand-50">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-2">
            <p className={`${label} text-sand-100/45`}>Visit</p>
            <address className="mt-5 space-y-1 text-[15px] not-italic text-sand-100/80">
              <p>Mombasa</p>
              <p>Swahili Coast, Kenya</p>
              <p className="pt-3 text-sand-100/50">4°03′S · 39°40′E</p>
            </address>
          </div>
        </div>
      </div>

      <div aria-hidden className="mt-16 select-none overflow-hidden">
        <p className="-mb-[0.18em] whitespace-nowrap text-center font-serif text-[clamp(5rem,25vw,26rem)] leading-[0.8] tracking-[-0.055em] text-sand-50/[0.07]">
          La <em className="text-yellow-500/25">Safari</em>
        </p>
      </div>
      <div className="relative border-t border-sand-50/10">
        <div className={`mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-3 px-5 py-6 text-sand-100/45 sm:px-8 ${label}`}>
          <span>© {new Date().getFullYear()} La Safari Hotel</span>
          <span>Mombasa · Kenya</span>
        </div>
      </div>
    </footer>
  );
}
