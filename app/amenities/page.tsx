import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ScrollFx } from "@/components/landing/scroll-fx";
import { Chapters, type Chapter } from "@/components/landing/chapters";

const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as React.CSSProperties;
const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

const CHAPTERS: Chapter[] = [
  {
    name: "Infinity Pool",
    tag: "Swim",
    image: "/images/pools.jpg",
    text: "Long, clear water framed by palms, with loungers in the shade and the sun doing the rest. Morning laps, afternoon floats.",
    note: "Towels and loungers poolside",
  },
  {
    name: "Spa & Wellness",
    tag: "Restore",
    image: "/images/spa.jpg",
    text: "Traditional and modern treatments inspired by African healing traditions, in quiet rooms made for slowing all the way down.",
    note: "Treatments by appointment",
  },
  {
    name: "Fine Dining",
    tag: "Taste",
    image: "/images/restaurant.jpg",
    text: "Local flavours meet international cooking: fresh catch, coastal spice, coconut and lime, served with care from breakfast to late supper.",
    note: "Breakfast, lunch and dinner",
  },
  {
    name: "The Bar",
    tag: "Sip",
    image: "/images/bar.jpg",
    text: "Slow-stirred classics, cold Kenyan beers and fresh juices. The best seat in the house when the evening comes in off the ocean.",
    note: "Sundowners every evening",
  },
  {
    name: "Private Beach",
    tag: "Wander",
    image: "/images/beach-paradise.jpg",
    text: "White sand and the warm Indian Ocean, with cabanas, personal service and water sports for the days you want a little more.",
    note: "Cabanas and water sports",
  },
  {
    name: "Ocean Pool",
    tag: "Float",
    image: "/images/recreation.jpg",
    text: "In-water loungers, a horizon that runs into the sea and the softest light of the day. Made for doing absolutely nothing.",
    note: "Best at golden hour",
  },
  {
    name: "Sun Terrace",
    tag: "Unwind",
    image: "/images/hotel-lounge.jpg",
    text: "Fresh towels, wide loungers and a breeze that never quite leaves. Read, nap, repeat until dinner.",
    note: "Open all day",
  },
];

const SERVICES = [
  ["Complimentary Wi-Fi", "Fast and free, in every room and every corner."],
  ["Room service", "Breakfast in bed or a late snack, brought to your door."],
  ["24/7 concierge", "Tours, tables and tips, any hour you need them."],
  ["Airport transfers", "Met on arrival and driven straight to the coast."],
  ["Childcare", "Looked-after little ones, so the grown-ups can rest."],
  ["Valet parking", "Hand over the keys and forget about the car."],
  ["Fitness centre", "Modern equipment, with trainers on request."],
  ["Business centre", "Fast internet, meeting rooms and support when work follows you."],
];

export default function AmenitiesPage() {
  return (
    <div className="bg-navy-950">
      <ScrollFx />

      {/* ───────────── Hero ───────────── */}
      <section data-hero className="relative isolate h-[100svh] min-h-[640px] overflow-hidden text-sand-50">
        <div className="curtain curtain-top" aria-hidden />
        <div className="curtain curtain-bottom" aria-hidden />
        <div className="absolute inset-0 -z-10 will-change-transform" style={{ transform: "translate3d(0, calc(var(--sy, 0) * 0.35px), 0)" }}>
          <Image src="/images/recreation.jpg" alt="The ocean-edge pool at La Safari at dusk" fill priority sizes="100vw" quality={72} className="animate-kenburns object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/75 via-navy-950/15 to-navy-950" />
          <div className="absolute inset-0 bg-gradient-to-tr from-yellow-950/50 via-transparent to-transparent mix-blend-multiply" />
        </div>
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />

        <div
          className="relative mx-auto flex h-full max-w-[96rem] flex-col justify-between px-5 pb-8 pt-28 sm:px-8 sm:pt-32"
          style={{ opacity: "calc(1 - var(--sy, 0) / 650)" }}
        >
          <div className={`fade-in flex flex-wrap items-center gap-x-6 gap-y-2 text-sand-100/80 ${label}`} style={d(1.4)}>
            <span>N° 02</span>
            <span className="h-px w-10 bg-yellow-300/70" />
            <span>Amenities</span>
            <span className="hidden text-sand-100/50 sm:inline">La Safari · Mombasa</span>
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <h1 className="font-serif text-[22vw] leading-[0.8] tracking-[-0.045em] sm:text-[clamp(4.6rem,14vw,15rem)]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="rise block" style={d(1.0)}>
                  Every
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.08em] sm:pl-[0.8em]">
                <span className="rise block italic text-yellow-300" style={d(1.12)}>
                  comfort,
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.1em]">
                <span className="rise outline-sand block" style={d(1.24)}>
                  close by.
                </span>
              </span>
            </h1>

            <ol className={`fade-in hidden space-y-2 border-l border-sand-50/20 pl-6 text-sand-100/70 lg:block ${label}`} style={d(1.8)}>
              {CHAPTERS.map((c, i) => (
                <li key={c.name} className="flex gap-4">
                  <span className="tabular-nums text-yellow-300">{String(i + 1).padStart(2, "0")}</span>
                  {c.name}
                </li>
              ))}
            </ol>
          </div>

          <div className="fade-in flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between" style={d(1.7)}>
            <p className="max-w-sm text-[13px] leading-relaxed text-sand-100/80">
              Pools, spa, a private beach, a kitchen that cooks the coast and a bar for the evenings. Everything here is made for unhurried days.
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

      {/* ───────────── Included with every stay ───────────── */}
      <section className="paper text-navy-900">
        <div className="mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-32">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className={`${label} text-yellow-700`} data-reveal>
                (01) — With every stay
              </p>
              <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.6vw,5.6rem)] leading-[0.9] tracking-[-0.03em]" data-reveal style={d(0.08)}>
                The little things, <em className="text-yellow-600">taken care of.</em>
              </h2>
            </div>
            <div className="grid border-t border-navy-900/15 sm:grid-cols-2 lg:col-span-8">
              {SERVICES.map(([t, s], i) => (
                <div
                  key={t}
                  data-reveal
                  style={d(0.05 * (i % 4))}
                  className="group relative border-b border-navy-900/15 py-6 sm:odd:pr-8 sm:even:border-l sm:even:pl-8"
                >
                  <p className={`${label} tabular-nums text-navy-400`}>{String(i + 1).padStart(2, "0")}</p>
                  <p className="mt-2 font-serif text-[clamp(1.8rem,2.6vw,2.6rem)] leading-tight transition-colors duration-300 group-hover:text-yellow-700">{t}</p>
                  <p className="mt-1 text-[14px] leading-relaxed text-navy-700/75">{s}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="carved opacity-70" />
      </section>

      {/* ───────────── Seven chapters ───────────── */}
      <section className="relative bg-navy-950">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-50" aria-hidden />
        <Chapters items={CHAPTERS} />
      </section>

      {/* ───────────── Events ───────────── */}
      <section className="bg-sand-100 text-navy-900">
        <div className="mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-32">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
            <h2 className="font-serif text-[clamp(3.4rem,9vw,9.5rem)] leading-[0.84] tracking-[-0.045em]" data-reveal>
              Celebrate <em className="text-yellow-600">here.</em>
            </h2>
            <div className="max-w-xs" data-reveal style={d(0.12)}>
              <p className={`${label} text-yellow-700`}>(03) — Events & venues</p>
              <p className="mt-4 text-[14px] leading-relaxed text-navy-700/80">
                From intimate gatherings to grand celebrations, with a team that looks after every detail.
              </p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-12 lg:grid-rows-2">
            <div className="group relative min-h-[420px] overflow-hidden rounded-sm lg:col-span-7 lg:row-span-2" data-reveal="mask">
              <div className="absolute inset-0">
                <Image src="/images/event-spaces.jpg" alt="The Grand Ballroom set for an event" fill sizes="(min-width:1024px) 58vw, 100vw" quality={72} className="object-cover transition-transform duration-[1400ms] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-6 p-7 text-sand-50 sm:p-10">
                  <div>
                    <p className={`${label} text-yellow-300`}>Weddings · galas · conferences</p>
                    <h3 className="mt-3 font-serif text-[clamp(2.6rem,5vw,4.8rem)] leading-[0.9]">Grand Ballroom</h3>
                  </div>
                  <p className="text-right font-serif leading-none">
                    <span className="block text-[clamp(4rem,8vw,7.5rem)] italic text-yellow-300">300</span>
                    <span className={`${label} text-sand-100/70`}>guests</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-sm bg-navy-900 p-7 text-sand-50 sm:p-9 lg:col-span-5" data-reveal style={d(0.1)}>
              <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-60" aria-hidden />
              <p className={`${label} relative text-yellow-300`}>Meetings</p>
              <div className="relative flex items-end justify-between gap-6">
                <h3 className="font-serif text-[clamp(2.2rem,3.4vw,3.4rem)] leading-[0.92]">
                  Executive
                  <br />
                  Boardroom
                </h3>
                <p className="text-right font-serif leading-none">
                  <span className="outline-sand block text-[clamp(5rem,9vw,8.5rem)] italic">20</span>
                  <span className={`${label} text-sand-100/70`}>seats</span>
                </p>
              </div>
            </div>

            <div className="group relative min-h-[260px] overflow-hidden rounded-sm lg:col-span-5" data-reveal="mask" style={d(0.18)}>
              <div className="absolute inset-0">
                <Image src="/images/beach-paradise.jpg" alt="The beachfront terrace" fill sizes="(min-width:1024px) 42vw, 100vw" quality={70} className="object-cover transition-transform duration-[1400ms] group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-yellow-950/85 via-yellow-950/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-7 text-sand-50 sm:p-9">
                  <p className={`${label} text-yellow-200`}>Ceremonies · sundowners</p>
                  <h3 className="mt-2 font-serif text-[clamp(2.2rem,3.4vw,3.4rem)] leading-[0.92]">Beachfront Terrace</h3>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-navy-900/15 pt-8" data-reveal>
            <p className="max-w-md text-[14px] leading-relaxed text-navy-700/80">Tell us the date, the guest count and the mood. We will put together the rest.</p>
            <Link href="/contact" className="group inline-flex items-center gap-3 rounded-full bg-navy-900 py-3.5 pl-6 pr-3 text-sm font-semibold text-sand-50 transition hover:bg-navy-700">
              Plan an event
              <span className="grid h-8 w-8 place-items-center rounded-full bg-yellow-500 transition-transform duration-500 group-hover:rotate-[-45deg]">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ───────────── Book ───────────── */}
      <section className="relative overflow-hidden bg-yellow-600 text-sand-50">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-70" aria-hidden />
        <div aria-hidden className="pointer-events-none absolute -bottom-[0.2em] left-0 right-0 overflow-hidden opacity-[0.12]">
          <div className="marquee marquee-slow">
            {[0, 1].map((k) => (
              <span key={k} className="shrink-0 whitespace-nowrap pr-[0.3em] font-serif text-[clamp(8rem,22vw,22rem)] italic leading-none text-navy-950">
                Pumzika · Pumzika ·
              </span>
            ))}
          </div>
        </div>
        <div className="relative mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-32">
          <p className={`${label} text-navy-950/70`} data-reveal>
            (04) — Pumzika: Swahili for “rest”
          </p>
          <h2 className="mt-6 max-w-5xl font-serif text-[clamp(3.4rem,9.5vw,10rem)] leading-[0.84] tracking-[-0.045em]" data-reveal style={d(0.08)}>
            Your lounger is <em className="text-navy-950">waiting.</em>
          </h2>
          <div className="mt-12 flex flex-wrap items-center gap-4" data-reveal style={d(0.18)}>
            <Link href="/reservations" className="group inline-flex items-center gap-3 rounded-full bg-navy-950 py-4 pl-7 pr-3.5 text-[15px] font-semibold text-sand-50 transition hover:bg-navy-800">
              Book your stay
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sand-50 text-navy-950 transition-transform duration-500 group-hover:rotate-[-45deg]">
                <ArrowRight size={16} />
              </span>
            </Link>
            <Link href="/rooms" className="group inline-flex items-center gap-2 rounded-full border border-sand-50/45 px-7 py-4 text-[15px] font-medium transition hover:bg-sand-50/10">
              See the rooms
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
