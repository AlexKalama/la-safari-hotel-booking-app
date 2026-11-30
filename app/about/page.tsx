import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ScrollFx } from "@/components/landing/scroll-fx";
import { Timeline, type Milestone } from "@/components/about/timeline";

export const metadata: Metadata = { title: "Our story · La Safari Hotel" };

const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as React.CSSProperties;
const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

const MILESTONES: Milestone[] = [
  {
    year: "2010",
    title: "A white house by the sea",
    text: "La Safari opened its doors on the Mombasa coast with a simple idea: warm Swahili welcome, unhurried days and the ocean always in view.",
    image: "/images/hotel-exterior.jpg",
  },
  {
    year: "2015",
    title: "Room to breathe",
    text: "New wings, the infinity pool and the spa. More space for guests to spread out, and more corners made for slowing down.",
    image: "/images/pools.jpg",
  },
  {
    year: "2018",
    title: "Recognised for service",
    text: "Awards for excellence in hospitality, earned by a team that remembers your name, your coffee and how you like your room.",
    image: "/images/hotel-lounge.jpg",
  },
  {
    year: "2020",
    title: "Lighter on the coast",
    text: "Sustainability programmes across the hotel: less plastic, local produce first and careful use of water on a coast we love.",
    image: "/images/beach-paradise.jpg",
  },
  {
    year: "2023",
    title: "Booking, made simple",
    text: "A new way to reserve: pick your room, pay by M-Pesa or card and get your confirmation in seconds.",
    image: "/images/rooms.jpg",
  },
];

const VALUES = [
  ["Excellence", "Service that is noticed for being thoughtful, not loud. The details are the whole point."],
  ["Sustainability", "Local suppliers, careful water use and a lighter footprint on the coast that hosts us."],
  ["Community", "Our team, our neighbours and our guests. We grow when Mombasa grows with us."],
];

const PEOPLE = [
  ["Alex Kalama", "Chief Executive Officer", "Fifteen years in luxury hospitality, leading La Safari with a vision for innovation and warmth."],
  ["Linah Mamito", "Chief Operations Officer", "Runs the house day to day, so every room, meal and transfer meets the same high standard."],
  ["David Mwangi", "Chief Financial Officer", "Keeps the hotel growing steadily, with investments that serve guests for years to come."],
  ["Sarah Omondi", "Director of Guest Experience", "Turns ordinary stays into moments you remember, from the first welcome to the last goodbye."],
];

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .join("");

export default function AboutPage() {
  return (
    <div className="bg-navy-950">
      <ScrollFx />

      {/* ───────────── Hero ───────────── */}
      <section data-hero className="relative isolate h-[100svh] min-h-[640px] overflow-hidden text-sand-50">
        <div className="curtain curtain-top" aria-hidden />
        <div className="curtain curtain-bottom" aria-hidden />
        <div className="absolute inset-0 -z-10 will-change-transform" style={{ transform: "translate3d(0, calc(var(--sy, 0) * 0.35px), 0)" }}>
          <Image src="/images/villa-pool.jpg" alt="The villa pool at La Safari" fill priority sizes="100vw" quality={72} className="animate-kenburns object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/80 via-navy-950/20 to-navy-950" />
          <div className="absolute inset-0 bg-gradient-to-tr from-yellow-950/50 via-transparent to-transparent mix-blend-multiply" />
        </div>
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />

        <div className="relative mx-auto flex h-full max-w-[96rem] flex-col justify-between px-5 pb-8 pt-28 sm:px-8 sm:pt-32" style={{ opacity: "calc(1 - var(--sy, 0) / 650)" }}>
          <div className={`fade-in flex flex-wrap items-center gap-x-6 gap-y-2 text-sand-100/80 ${label}`} style={d(1.4)}>
            <span>N° 04</span>
            <span className="h-px w-10 bg-yellow-300/70" />
            <span>Our story</span>
            <span className="hidden text-sand-100/50 sm:inline">Est. 2010 · Mombasa</span>
          </div>

          <h1 className="font-serif text-[23vw] leading-[0.8] tracking-[-0.045em] sm:text-[clamp(4.6rem,15vw,16rem)]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span className="rise block" style={d(1.0)}>
                Fifteen
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em] sm:pl-[1.1em]">
              <span className="rise block italic text-yellow-300" style={d(1.12)}>
                years of
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.1em]">
              <span className="rise outline-sand block" style={d(1.24)}>
                karibu.
              </span>
            </span>
          </h1>

          <div className="fade-in flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between" style={d(1.7)}>
            <p className="max-w-sm text-[13px] leading-relaxed text-sand-100/80">
              <em className="font-serif text-base not-italic text-yellow-300">Karibu</em> is Swahili for “welcome”. We have been saying it on this coast since 2010, and we still mean it every time.
            </p>
            <div className={`hidden items-center gap-4 text-sand-100/70 sm:flex ${label}`}>
              Scroll
              <span className="relative block h-14 w-px overflow-hidden bg-sand-50/20">
                <span className="animate-scrollcue absolute inset-0 bg-yellow-300" />
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── Manifesto ───────────── */}
      <section className="paper text-navy-900">
        <div className="mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-36">
          <p className={`${label} text-yellow-700`} data-reveal>
            (01) — Our purpose
          </p>
          <p className="mt-8 max-w-6xl font-serif text-[clamp(2.1rem,4.6vw,4.6rem)] leading-[1.04] tracking-[-0.025em]" data-reveal style={d(0.08)}>
            We built La Safari for the slow kind of holiday: <em className="text-yellow-600">salt on your skin,</em> nowhere to be, and people who look after you
            <span className="outline-navy"> without being asked.</span>
          </p>

          <div className="mt-20 grid gap-px overflow-hidden rounded-sm border border-navy-900/15 bg-navy-900/15 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["2010", "Opened on the coast"],
              ["15", "Years of welcome"],
              ["300", "Guests in the ballroom"],
              ["24/7", "Concierge, always on"],
            ].map(([n, t], i) => (
              <div key={t} className="bg-sand-50 p-8 sm:p-10" data-reveal style={d(i * 0.07)}>
                <p className={`font-serif text-[clamp(3.8rem,6vw,6rem)] leading-none tracking-[-0.04em] ${i % 2 ? "italic text-yellow-600" : ""}`}>{n}</p>
                <p className={`${label} mt-4 text-navy-700/70`}>{t}</p>
              </div>
            ))}
          </div>

          <div className="mt-20 grid items-center gap-10 lg:grid-cols-12">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm lg:col-span-5" data-reveal="mask">
              <div className="absolute inset-0">
                <Image src="/images/hotel-lounge.jpg" alt="The lounge at La Safari" fill sizes="(min-width:1024px) 40vw, 100vw" quality={70} className="object-cover" />
              </div>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <p className={`${label} text-yellow-700`} data-reveal>
                Our mission
              </p>
              <p className="mt-5 font-serif text-[clamp(1.8rem,2.6vw,2.6rem)] leading-[1.15]" data-reveal style={d(0.06)}>
                To give every guest exceptional hospitality that celebrates the rich coastal culture of Mombasa, with modern comfort and real care.
              </p>
              <p className={`${label} mt-12 text-yellow-700`} data-reveal>
                Our vision
              </p>
              <p className="mt-5 text-[16px] leading-relaxed text-navy-700/80" data-reveal style={d(0.06)}>
                To be the most loved hotel on the Swahili coast, known for warm service, a light footprint and the kind of days you keep thinking about long after you have gone home.
              </p>
            </div>
          </div>
        </div>
        <div className="carved opacity-70" />
      </section>

      {/* ───────────── Timeline ───────────── */}
      <section className="relative bg-navy-950 text-sand-50">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-40" aria-hidden />
        <div className="relative mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-32">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <h2 className="font-serif text-[clamp(3.4rem,9vw,9.5rem)] leading-[0.84] tracking-[-0.045em]" data-reveal>
              The <em className="text-yellow-300">journey.</em>
            </h2>
            <p className={`${label} max-w-[16rem] text-sand-100/60`} data-reveal style={d(0.1)}>
              (02) — Five chapters, 2010 to today
            </p>
          </div>
          <div className="mt-16 lg:mt-0">
            <Timeline items={MILESTONES} />
          </div>
        </div>
      </section>

      {/* ───────────── Values ───────────── */}
      <section className="bg-sand-100 text-navy-900">
        <div className="mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-32">
          <p className={`${label} text-yellow-700`} data-reveal>
            (03) — What we stand for
          </p>
          <ol className="mt-10 border-t border-navy-900/15">
            {VALUES.map(([t, s], i) => (
              <li key={t} data-reveal style={d(i * 0.06)} className="group grid items-baseline gap-4 border-b border-navy-900/15 py-8 md:grid-cols-[6rem_1fr_minmax(0,26rem)] md:py-10">
                <span className={`${label} tabular-nums text-navy-400`}>{String(i + 1).padStart(2, "0")}</span>
                <span className="font-serif text-[clamp(3rem,8vw,8rem)] leading-[0.9] tracking-[-0.04em] transition-all duration-500 group-hover:translate-x-3 group-hover:italic group-hover:text-yellow-700">
                  {t}
                </span>
                <span className="text-[15px] leading-relaxed text-navy-700/80">{s}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── People ───────────── */}
      <section className="relative overflow-hidden bg-navy-900 text-sand-50">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-50" aria-hidden />
        <div className="relative mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-32">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
            <h2 className="font-serif text-[clamp(3.2rem,8vw,8.5rem)] leading-[0.86] tracking-[-0.045em]" data-reveal>
              The people <br className="hidden sm:block" />
              <em className="text-yellow-300">behind it.</em>
            </h2>
            <p className="max-w-xs text-[14px] leading-relaxed text-sand-100/70" data-reveal style={d(0.1)}>
              A small leadership team with one shared job: making sure the house feels like yours the moment you arrive.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PEOPLE.map(([name, role, bio], i) => (
              <article
                key={name}
                data-reveal
                style={d(i * 0.07)}
                className="group relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-sm border border-sand-50/10 bg-navy-950/60 p-7 transition-colors duration-500 hover:border-yellow-300/40 hover:bg-navy-950"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -right-4 -top-6 font-serif text-[9rem] italic leading-none text-sand-50/[0.05] transition-all duration-700 group-hover:-translate-x-3 group-hover:text-yellow-300/15"
                >
                  {initials(name)}
                </span>
                <span className="grid h-14 w-14 place-items-center rounded-full bg-yellow-600 font-serif text-xl text-sand-50">{initials(name)}</span>
                <div>
                  <p className={`${label} text-yellow-300`}>{role}</p>
                  <h3 className="mt-3 font-serif text-[2.4rem] leading-[0.95]">{name}</h3>
                  <p className="mt-4 text-[14px] leading-relaxed text-sand-100/65">{bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────── CTA ───────────── */}
      <section className="relative overflow-hidden bg-yellow-600 text-sand-50">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-70" aria-hidden />
        <div aria-hidden className="pointer-events-none absolute -bottom-[0.2em] left-0 right-0 overflow-hidden opacity-[0.12]">
          <div className="marquee marquee-slow">
            {[0, 1].map((k) => (
              <span key={k} className="shrink-0 whitespace-nowrap pr-[0.3em] font-serif text-[clamp(8rem,22vw,22rem)] italic leading-none text-navy-950">
                Karibu nyumbani · Karibu nyumbani ·
              </span>
            ))}
          </div>
        </div>
        <div className="relative mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-32">
          <p className={`${label} text-navy-950/70`} data-reveal>
            (04) — Karibu nyumbani: “welcome home”
          </p>
          <h2 className="mt-6 max-w-5xl font-serif text-[clamp(3.4rem,9.5vw,10rem)] leading-[0.84] tracking-[-0.045em]" data-reveal style={d(0.08)}>
            Write the next <em className="text-navy-950">chapter</em> with us.
          </h2>
          <div className="mt-12 flex flex-wrap items-center gap-4" data-reveal style={d(0.18)}>
            <Link href="/rooms" className="group inline-flex items-center gap-3 rounded-full bg-navy-950 py-4 pl-7 pr-3.5 text-[15px] font-semibold text-sand-50 transition hover:bg-navy-800">
              Book your stay
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sand-50 text-navy-950 transition-transform duration-500 group-hover:rotate-[-45deg]">
                <ArrowRight size={16} />
              </span>
            </Link>
            <Link href="/contact" className="group inline-flex items-center gap-2 rounded-full border border-sand-50/45 px-7 py-4 text-[15px] font-medium transition hover:bg-sand-50/10">
              Talk to us
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
