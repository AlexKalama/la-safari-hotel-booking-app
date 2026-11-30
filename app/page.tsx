import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ScrollFx } from "@/components/landing/scroll-fx";
import { Experiences } from "@/components/landing/experiences";

const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as React.CSSProperties;

const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

const MARQUEE = ["Karibu", "Pwani", "Mombasa", "Indian Ocean", "Old Town", "Swahili Coast"];

const ROOMS = ["/images/room-1.jpg", "/images/room-2.jpg", "/images/room-3.jpg", "/images/room-4.jpg", "/images/room-5.jpg", "/images/room-6.jpg"];

// The ocean picture behind the "Pwani" lettering, resized and re-encoded by Next's image optimiser.
const OCEAN = "/_next/image?url=%2Fimages%2Fbeach-paradise.jpg&w=1200&q=60";

export default function HomePage() {
  return (
    <div className="bg-navy-950">
      <ScrollFx />

      {/* ───────────── 01 · Hero ───────────── */}
      <section data-hero className="relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-navy-950 text-sand-50">
        <div className="curtain curtain-top" aria-hidden />
        <div className="curtain curtain-bottom" aria-hidden />

        <div className="absolute inset-0 -z-10 will-change-transform" style={{ transform: "translate3d(0, calc(var(--sy, 0) * 0.35px), 0)" }}>
          <Image
            src="/images/villa-pool.jpg"
            alt="La Safari Hotel: the white villa above the pool at dusk"
            fill
            priority
            sizes="100vw"
            quality={72}
            className="animate-kenburns object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-950/10 to-navy-950" />
          <div className="absolute inset-0 bg-gradient-to-r from-yellow-950/55 via-transparent to-navy-900/40 mix-blend-multiply" />
        </div>
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />

        <div
          className="relative mx-auto flex h-full max-w-[96rem] flex-col justify-between px-5 pb-8 pt-28 sm:px-8 sm:pt-32"
          style={{ opacity: "calc(1 - var(--sy, 0) / 650)" }}
        >
          {/* top meta line */}
          <div className={`fade-in flex flex-wrap items-center gap-x-6 gap-y-2 text-sand-100/80 ${label}`} style={d(1.4)}>
            <span>N° 01</span>
            <span className="h-px w-10 bg-yellow-300/70" />
            <span>Mombasa, Kenya</span>
            <span className="hidden text-sand-100/50 sm:inline">4°03′S · 39°40′E</span>
          </div>

          {/* title */}
          <div>
            <h1 className="font-serif text-[27vw] sm:text-[clamp(4.6rem,19vw,19rem)] leading-[0.8] tracking-[-0.045em] text-sand-50">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="rise block" style={d(1.0)}>
                  La Safari
                </span>
              </span>
              <span className="-mt-[0.04em] flex items-end gap-[0.12em] overflow-hidden pb-[0.1em] pl-[0.06em] sm:pl-[1.4em]">
                <span className="rise block italic text-yellow-300" style={d(1.15)}>
                  Hotel
                </span>
                <span className="rise mb-[0.25em] hidden max-w-[17rem] font-sans text-[13px] not-italic leading-snug tracking-normal text-sand-100/80 lg:block" style={d(1.3)}>
                  A white house on the Swahili coast. Salt air, slow mornings and the warm Indian Ocean.
                </span>
              </span>
            </h1>
          </div>

          {/* bottom row */}
          <div className="fade-in flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between" style={d(1.7)}>
            <p className="max-w-xs text-[13px] leading-relaxed text-sand-100/80 lg:hidden">
              A white house on the Swahili coast. Salt air, slow mornings and the warm Indian Ocean.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/reservations"
                className="group inline-flex items-center gap-3 rounded-full bg-sand-50 py-3.5 pl-6 pr-3 text-sm font-semibold text-navy-900 transition hover:bg-yellow-300"
              >
                Book your stay
                <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-900 text-sand-50 transition-transform duration-500 group-hover:rotate-[-45deg]">
                  <ArrowRight size={15} />
                </span>
              </Link>
              <Link href="/rooms" className="inline-flex items-center gap-2 rounded-full border border-sand-50/35 px-6 py-3.5 text-sm font-medium text-sand-50 backdrop-blur-sm transition hover:bg-sand-50/10">
                Explore rooms
              </Link>
            </div>
            <div className={`hidden items-center gap-4 text-sand-100/70 lg:flex ${label}`}>
              Scroll
              <span className="relative block h-14 w-px overflow-hidden bg-sand-50/20">
                <span className="animate-scrollcue absolute inset-0 bg-yellow-300" />
              </span>
            </div>
          </div>
        </div>

        <p className={`fade-in vertical absolute right-5 top-1/2 hidden -translate-y-1/2 text-sand-100/50 lg:block ${label}`} style={d(1.9)}>
          Indian Ocean — Swahili Coast — Karibu
        </p>
      </section>

      {/* ───────────── Marquee ───────────── */}
      <section aria-hidden className="overflow-hidden border-y border-yellow-900/40 bg-yellow-700 py-5 sm:py-7">
        <div className="marquee">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {MARQUEE.map((w, i) => (
                <span key={w} className="flex items-center">
                  <span className={`px-6 font-serif text-[clamp(2.6rem,7vw,6.5rem)] leading-none ${i % 2 ? "outline-sand italic" : "text-sand-50"}`}>{w}</span>
                  <span className="text-xl text-navy-900">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* ───────────── 02 · Karibu ───────────── */}
      <section className="paper relative overflow-hidden text-navy-900">
        <div className="mx-auto grid max-w-[96rem] gap-14 px-5 py-24 sm:px-8 md:py-36 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <p className={`${label} text-yellow-700`} data-reveal>
              (02) — Karibu
            </p>
            <p className="mt-6 max-w-[16rem] text-[13px] leading-relaxed text-navy-700/80" data-reveal style={d(0.1)}>
              Karibu means welcome in Swahili. It is the first word you will hear at La Safari, and the one we try to live up to.
            </p>
          </div>
          <div className="lg:col-span-9">
            <h2 className="font-serif text-[clamp(2.4rem,5.4vw,5.6rem)] leading-[1.02] tracking-[-0.025em]" data-reveal>
              A quiet house by the ocean, where <em className="text-yellow-600">slow mornings</em>, salt air and{" "}
              <span className="outline-navy italic">Swahili</span> hospitality set the pace of every day.
            </h2>
            <div className="mt-14 grid gap-10 border-t border-navy-900/15 pt-10 sm:grid-cols-3">
              {[
                ["Stay", "Rooms and suites dressed in coastal light, carved wood and soft linen."],
                ["Taste", "A kitchen that cooks the coast: fresh catch, spice, coconut and lime."],
                ["Unwind", "Pools, spa and the beach, with nowhere you have to be."],
              ].map(([t, s], i) => (
                <div key={t} data-reveal style={d(0.08 * i)}>
                  <p className={`${label} text-navy-400`}>{String(i + 1).padStart(2, "0")}</p>
                  <p className="mt-3 font-serif text-4xl">{t}</p>
                  <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-navy-700/80">{s}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="carved opacity-70" />
      </section>

      {/* ───────────── 03 · Experiences ───────────── */}
      <section className="relative overflow-hidden bg-navy-900 text-sand-50">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-36">
          <div className="mb-16 flex flex-wrap items-end justify-between gap-8">
            <h2 className="font-serif text-[clamp(3.4rem,10vw,10rem)] leading-[0.85] tracking-[-0.04em]" data-reveal>
              Days, <em className="text-yellow-300">well</em>
              <br />
              <span className="outline-sand">spent.</span>
            </h2>
            <div className="max-w-xs" data-reveal style={d(0.15)}>
              <p className={`${label} text-yellow-300`}>(03) — Experiences</p>
              <p className="mt-4 text-[14px] leading-relaxed text-sand-100/70">Six ways to fill a day at La Safari. Hover or tap to look closer.</p>
            </div>
          </div>
          <Experiences />
        </div>
      </section>

      {/* ───────────── 04 · Rooms ───────────── */}
      <section className="relative overflow-hidden bg-sand-100 text-navy-900">
        <div className="mx-auto grid max-w-[96rem] items-center gap-12 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-12">
          <div className="relative lg:col-span-7" data-reveal="mask">
            <div className="xfade relative aspect-[4/3] overflow-hidden rounded-sm bg-navy-900 sm:aspect-[16/11]">
              {ROOMS.map((src, i) => (
                <div key={src} className="absolute inset-0">
                  <Image src={src} alt={`Guest room ${i + 1} at La Safari`} fill sizes="(min-width:1024px) 58vw, 100vw" quality={72} className="object-cover" />
                </div>
              ))}
            </div>
            <p className={`absolute -bottom-7 left-0 text-navy-700/60 ${label}`}>Six room styles · each one different</p>
          </div>
          <div className="lg:col-span-5 lg:pl-6">
            <p className={`${label} text-yellow-700`} data-reveal>
              (04) — Rooms & suites
            </p>
            <h2 className="mt-6 font-serif text-[clamp(3.2rem,7vw,7.2rem)] leading-[0.88] tracking-[-0.035em]" data-reveal style={d(0.08)}>
              Rooms that <em className="text-yellow-600">breathe</em>.
            </h2>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-navy-700/85" data-reveal style={d(0.16)}>
              High ceilings, a sea breeze through the shutters and beds you will not want to leave. Every room is made for long sleeps and lazy afternoons.
            </p>
            <div className="mt-9 flex flex-wrap gap-3" data-reveal style={d(0.24)}>
              <Link href="/rooms" className="group inline-flex items-center gap-3 rounded-full bg-navy-900 py-3.5 pl-6 pr-3 text-sm font-semibold text-sand-50 transition hover:bg-navy-700">
                See rooms & rates
                <span className="grid h-8 w-8 place-items-center rounded-full bg-yellow-500 transition-transform duration-500 group-hover:rotate-[-45deg]">
                  <ArrowRight size={15} />
                </span>
              </Link>
              <Link href="/reservations" className="inline-flex items-center rounded-full border border-navy-900/25 px-6 py-3.5 text-sm font-medium transition hover:bg-navy-900/5">
                Check dates
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ───────────── 05 · Pwani ───────────── */}
      <section className="relative overflow-hidden bg-navy-950 py-20 text-sand-50 md:py-28">
        <div className="mx-auto max-w-[96rem] px-5 sm:px-8">
          <div className="flex items-center justify-between text-sand-100/60" data-reveal>
            <p className={label}>(05) — The coast</p>
            <p className={label}>Pwani · Swahili for “the coast”</p>
          </div>
        </div>
        <p
          className="ocean-type mt-4 select-none text-center font-serif text-[clamp(7rem,31vw,34rem)] italic leading-[0.8] tracking-[-0.06em]"
          style={{ backgroundImage: `url(${OCEAN})` }}
          data-reveal
          aria-label="Pwani"
        >
          Pwani
        </p>
        <div className="mx-auto mt-8 grid max-w-[96rem] gap-6 px-5 sm:px-8 md:grid-cols-3">
          {[
            ["Old Town", "Coral-stone streets, carved doors and spice markets in the heart of Mombasa."],
            ["Fort Jesus", "Mombasa's sixteenth-century fortress and a UNESCO World Heritage Site."],
            ["The reef", "Warm, clear water for snorkelling, dhow trips and long afternoon swims."],
          ].map(([t, s], i) => (
            <div key={t} className="border-t border-sand-50/15 pt-5" data-reveal style={d(0.08 * i)}>
              <p className="font-serif text-3xl">{t}</p>
              <p className="mt-2 max-w-xs text-[14px] leading-relaxed text-sand-100/65">{s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ───────────── 06 · Book ───────────── */}
      <section className="relative overflow-hidden bg-yellow-600 text-sand-50">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-70" aria-hidden />
        <div aria-hidden className="pointer-events-none absolute -bottom-[0.2em] left-0 right-0 overflow-hidden opacity-[0.12]">
          <div className="marquee marquee-slow">
            {[0, 1].map((k) => (
              <span key={k} className="shrink-0 whitespace-nowrap pr-[0.3em] font-serif text-[clamp(8rem,22vw,22rem)] italic leading-none text-navy-950">
                Karibu sana · Karibu sana ·
              </span>
            ))}
          </div>
        </div>
        <div className="relative mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-36">
          <p className={`${label} text-navy-950/70`} data-reveal>
            (06) — Reservations
          </p>
          <h2 className="mt-6 max-w-5xl font-serif text-[clamp(3.6rem,11vw,11rem)] leading-[0.84] tracking-[-0.045em]" data-reveal style={d(0.08)}>
            Stay with <em className="text-navy-950">us.</em>
          </h2>
          <div className="mt-12 flex flex-wrap items-center gap-4" data-reveal style={d(0.18)}>
            <Link
              href="/reservations"
              className="group inline-flex items-center gap-3 rounded-full bg-navy-950 py-4 pl-7 pr-3.5 text-[15px] font-semibold text-sand-50 transition hover:bg-navy-800"
            >
              Reserve your dates
              <span className="grid h-9 w-9 place-items-center rounded-full bg-sand-50 text-navy-950 transition-transform duration-500 group-hover:rotate-[-45deg]">
                <ArrowRight size={16} />
              </span>
            </Link>
            <Link href="/contact" className="group inline-flex items-center gap-2 rounded-full border border-sand-50/45 px-7 py-4 text-[15px] font-medium transition hover:bg-sand-50/10">
              Ask us anything
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
