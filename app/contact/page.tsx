import Image from "next/image";
import type { Metadata } from "next";
import { ArrowUpRight, Plus } from "lucide-react";
import { ScrollFx } from "@/components/landing/scroll-fx";
import { SandField } from "@/components/auth/sand-field";
import { ContactForm } from "@/components/contact/contact-form";
import { HOTEL } from "@/lib/contact";

export const metadata: Metadata = { title: "Contact · La Safari Hotel" };

const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as React.CSSProperties;
const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

const FAQ = [
  ["How do I book a room?", "Choose a room, pick your dates and guests, then reserve. Your room is held for 30 minutes while you pay, and confirmed the moment payment goes through."],
  ["How can I pay?", "M-Pesa or card, right on the booking page. You get a receipt on screen and by email."],
  ["Can I cancel?", "Yes. A stay you have paid for can be cancelled up to 48 hours before check-in and is refunded in full. An unpaid hold can be released at any time from My stays."],
  ["Do you arrange airport transfers?", "We do. Tell us your flight in a message or when you book and we will meet you on arrival and drive you straight to the coast."],
  ["Can you host our wedding or event?", "Our Grand Ballroom seats 300, the boardroom 20, and the beachfront terrace is made for ceremonies and sundowners. Send us the date and guest count and we will put a plan together."],
];

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  return (
    <div className="bg-navy-950">
      <ScrollFx />

      {/* ───────────── Hero ───────────── */}
      <section data-hero className="relative isolate h-[88svh] min-h-[600px] overflow-hidden text-sand-50">
        <div className="curtain curtain-top" aria-hidden />
        <div className="curtain curtain-bottom" aria-hidden />
        <div className="absolute inset-0 -z-10 will-change-transform" style={{ transform: "translate3d(0, calc(var(--sy, 0) * 0.35px), 0)" }}>
          <Image src="/images/beach-paradise.jpg" alt="The beach in front of La Safari" fill priority sizes="100vw" quality={72} className="animate-kenburns object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/80 via-navy-950/25 to-navy-950" />
        </div>
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />

        <div className="relative mx-auto flex h-full max-w-[96rem] flex-col justify-between px-5 pb-10 pt-28 sm:px-8 sm:pt-32" style={{ opacity: "calc(1 - var(--sy, 0) / 600)" }}>
          <div className={`fade-in flex flex-wrap items-center gap-x-6 gap-y-2 text-sand-100/80 ${label}`} style={d(1.4)}>
            <span>N° 05</span>
            <span className="h-px w-10 bg-yellow-300/70" />
            <span>Contact</span>
            <span className="hidden text-sand-100/50 sm:inline">We reply within hours</span>
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <h1 className="font-serif text-[26vw] leading-[0.8] tracking-[-0.05em] sm:text-[clamp(5rem,18vw,18rem)]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="rise block" style={d(1.0)}>
                  Say
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.1em] sm:pl-[0.9em]">
                <span className="rise block italic text-yellow-300" style={d(1.14)}>
                  jambo.
                </span>
              </span>
            </h1>
            <p className="fade-in max-w-xs pb-4 text-[13px] leading-relaxed text-sand-100/80" style={d(1.7)}>
              <em className="font-serif text-base not-italic text-yellow-300">Jambo</em> means hello. Ask about a room, plan an event or tell us what would make your stay perfect.
            </p>
          </div>
        </div>
      </section>

      {/* ───────────── Write to us ───────────── */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-sand-50">
        <SandField className="absolute inset-0 -z-10 h-full w-full opacity-70" />
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-navy-950 via-transparent to-navy-950" aria-hidden />
        <div className="mx-auto grid max-w-[96rem] gap-14 px-5 py-20 sm:px-8 md:py-28 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className={`${label} text-yellow-300`} data-reveal>
              (01) — Talk to a person
            </p>
            <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.4vw,5.4rem)] leading-[0.9] tracking-[-0.03em]" data-reveal style={d(0.06)}>
              Real people, <em className="text-yellow-300">day and night.</em>
            </h2>

            <dl className="mt-12 border-t border-sand-50/12">
              {[
                ["Call reservations", HOTEL.phone, HOTEL.phoneHref, "Every day, 24 hours"],
                ["WhatsApp", HOTEL.phone, HOTEL.whatsapp, "Quick questions, quick answers"],
                ["Email bookings", HOTEL.reservations, `mailto:${HOTEL.reservations}`, "Replies within a few hours"],
                ["Events & business", HOTEL.business, `mailto:${HOTEL.business}`, "Mon–Fri, 9am–5pm EAT"],
              ].map(([k, v, href, note], i) => (
                <div key={k} className="border-b border-sand-50/12" data-reveal style={d(0.05 * i)}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group flex items-end justify-between gap-6 py-5">
                    <span>
                      <dt className={`${label} text-sand-100/50`}>{k}</dt>
                      <dd className="mt-2 break-all font-serif text-[clamp(1.5rem,2.4vw,2.2rem)] leading-tight transition-colors group-hover:text-yellow-300">{v}</dd>
                      <dd className="mt-1 text-[12px] text-sand-100/50">{note}</dd>
                    </span>
                    <ArrowUpRight size={20} className="mb-2 shrink-0 text-sand-100/40 transition-all duration-500 group-hover:rotate-45 group-hover:text-yellow-300" />
                  </a>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-6 lg:col-start-7 lg:pt-10" data-reveal style={d(0.1)}>
            <ContactForm defaultTopic={sp.topic} />
          </div>
        </div>
      </section>

      {/* ───────────── Questions ───────────── */}
      <section className="paper text-navy-900">
        <div className="mx-auto grid max-w-[96rem] gap-12 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className={`${label} text-yellow-700`} data-reveal>
              (02) — Good to know
            </p>
            <h2 className="mt-6 font-serif text-[clamp(2.8rem,5.6vw,5.6rem)] leading-[0.9] tracking-[-0.03em]" data-reveal style={d(0.06)}>
              Before you <em className="text-yellow-600">ask.</em>
            </h2>
          </div>
          <div className="border-t border-navy-900/15 lg:col-span-8">
            {FAQ.map(([q, a], i) => (
              <details key={q} className="group border-b border-navy-900/15" data-reveal style={d(0.05 * i)}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-baseline gap-5">
                    <span className={`${label} tabular-nums text-navy-400`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="font-serif text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight transition-colors group-hover:text-yellow-700 group-open:text-yellow-700">{q}</span>
                  </span>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-navy-900/20 transition-all duration-500 group-open:rotate-45 group-open:bg-navy-900 group-open:text-sand-50">
                    <Plus size={16} />
                  </span>
                </summary>
                <p className="max-w-2xl pb-7 pl-[3.1rem] text-[15px] leading-relaxed text-navy-700/80">{a}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="carved opacity-70" />
      </section>

      {/* ───────────── Find us ───────────── */}
      <section className="relative isolate overflow-hidden text-sand-50">
        <div className="absolute inset-0 -z-10">
          <Image src="/images/hotel-exterior.jpg" alt="" fill sizes="100vw" quality={65} className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/75 to-navy-950/30" />
        </div>
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-60" aria-hidden />
        <div className="relative mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-36">
          <p className={`${label} text-yellow-300`} data-reveal>
            (03) — Find us
          </p>
          <p className="mt-6 font-serif text-[clamp(3.6rem,11vw,11rem)] leading-[0.82] tracking-[-0.05em]" data-reveal style={d(0.06)}>
            {HOTEL.city},
            <br />
            <em className="outline-sand">on the coast.</em>
          </p>
          <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-6" data-reveal style={d(0.14)}>
            <p className={`${label} text-sand-100/70`}>
              {HOTEL.region} · {HOTEL.coords}
            </p>
            <a href={HOTEL.maps} target="_blank" rel="noreferrer" className="group inline-flex items-center gap-3 rounded-full bg-sand-50 py-3.5 pl-6 pr-3 text-sm font-semibold text-navy-900 transition hover:bg-yellow-300">
              Open in Google Maps
              <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-900 text-sand-50 transition-transform duration-500 group-hover:rotate-45">
                <ArrowUpRight size={15} />
              </span>
            </a>
          </div>
          <p className="mt-10 max-w-md text-[14px] leading-relaxed text-sand-100/70" data-reveal style={d(0.2)}>
            Around 30 minutes from Moi International Airport. Ask for a transfer and we will meet you at arrivals.
          </p>
        </div>
      </section>
    </div>
  );
}
