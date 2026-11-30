import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Users, Search } from "lucide-react";
import { ScrollFx } from "@/components/landing/scroll-fx";
import { TiltCard } from "@/components/rooms/tilt-card";
import { getRooms, getBusy, isFree } from "@/lib/rooms";
import { addDays, formatKES, formatStayDate, isISODate, nightsBetween, toISODate } from "@/lib/booking";

export const metadata: Metadata = { title: "Rooms & suites · La Safari Hotel" };
export const dynamic = "force-dynamic";

const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";
const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as React.CSSProperties;

export default async function RoomsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const today = toISODate(new Date());
  const checkIn = isISODate(sp.in) && sp.in >= today ? sp.in : null;
  const checkOut = checkIn && isISODate(sp.out) && sp.out > checkIn ? sp.out : null;
  const guests = Math.min(12, Math.max(1, Number(sp.guests) || 2));
  const searching = Boolean(checkIn && checkOut);
  const nights = searching ? nightsBetween(checkIn!, checkOut!) : 0;

  const [rooms, busy] = await Promise.all([getRooms(), searching ? getBusy() : Promise.resolve([])]);
  const list = rooms.map((r) => {
    const fits = r.capacity >= guests;
    const free = searching ? isFree(busy.filter((b) => b.room_id === r.id), checkIn!, checkOut!) : true;
    return { ...r, fits, free, ok: fits && free };
  });
  // available rooms first when searching
  if (searching) list.sort((a, b) => Number(b.ok) - Number(a.ok));
  const available = list.filter((r) => r.ok).length;

  const q = (r: { id: string }) => {
    const p = new URLSearchParams();
    if (checkIn) p.set("in", checkIn);
    if (checkOut) p.set("out", checkOut);
    p.set("adults", String(guests));
    return `/rooms/${r.id}?${p.toString()}`;
  };

  return (
    <div className="bg-navy-950">
      <ScrollFx />

      {/* ───────────── Hero + search ───────────── */}
      <section data-hero className="relative isolate min-h-[92svh] overflow-hidden text-sand-50">
        <div className="curtain curtain-top" aria-hidden />
        <div className="curtain curtain-bottom" aria-hidden />
        <div className="absolute inset-0 -z-10 will-change-transform" style={{ transform: "translate3d(0, calc(var(--sy, 0) * 0.3px), 0)" }}>
          <Image src="/images/room-3.jpg" alt="A suite at La Safari Hotel" fill priority sizes="100vw" quality={72} className="animate-kenburns object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/80 via-navy-950/30 to-navy-950" />
        </div>
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />

        <div className="relative mx-auto flex min-h-[92svh] max-w-[96rem] flex-col justify-end gap-10 px-5 pb-12 pt-32 sm:px-8">
          <div>
            <p className={`fade-in text-sand-100/80 ${label}`} style={d(1.3)}>
              N° 03 — Rooms & suites
            </p>
            <h1 className="mt-5 font-serif text-[19vw] leading-[0.8] tracking-[-0.045em] sm:text-[clamp(4.6rem,12vw,13rem)]">
              <span className="block overflow-hidden pb-[0.06em]">
                <span className="rise block" style={d(1.0)}>
                  Sleep by
                </span>
              </span>
              <span className="block overflow-hidden pb-[0.1em]">
                <span className="rise block italic text-yellow-300" style={d(1.15)}>
                  the ocean.
                </span>
              </span>
            </h1>
          </div>

          {/* availability search: a plain form, so it works before JavaScript loads */}
          <form action="/rooms" method="get" className="fade-in grid gap-2 rounded-[26px] border border-sand-50/15 bg-navy-900/55 p-2 backdrop-blur-xl sm:grid-cols-[1fr_1fr_0.7fr_auto]" style={d(1.6)}>
            <label className="rounded-[20px] px-5 py-3 transition hover:bg-sand-50/5">
              <span className={`${label} block text-yellow-300`}>Check-in</span>
              <input type="date" name="in" required min={today} defaultValue={checkIn ?? ""} className="mt-1 w-full bg-transparent text-[15px] text-sand-50 outline-none [color-scheme:dark]" />
            </label>
            <label className="rounded-[20px] px-5 py-3 transition hover:bg-sand-50/5">
              <span className={`${label} block text-yellow-300`}>Check-out</span>
              <input type="date" name="out" required min={addDays(today, 1)} defaultValue={checkOut ?? ""} className="mt-1 w-full bg-transparent text-[15px] text-sand-50 outline-none [color-scheme:dark]" />
            </label>
            <label className="rounded-[20px] px-5 py-3 transition hover:bg-sand-50/5">
              <span className={`${label} block text-yellow-300`}>Guests</span>
              <select name="guests" defaultValue={String(guests)} className="mt-1 w-full bg-transparent text-[15px] text-sand-50 outline-none [&>option]:text-navy-900">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} guest{n > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </label>
            <button className="flex items-center justify-center gap-2 rounded-[20px] bg-yellow-600 px-7 py-4 text-sm font-semibold transition hover:bg-yellow-500">
              <Search size={16} /> Check availability
            </button>
          </form>
        </div>
      </section>

      {/* ───────────── Results ───────────── */}
      <section className="paper relative text-navy-900">
        <div className="mx-auto max-w-[96rem] px-5 py-20 sm:px-8 md:py-28">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6 border-b border-navy-900/15 pb-8">
            <div data-reveal>
              <p className={`${label} text-yellow-700`}>{searching ? "(Your stay)" : "(The collection)"}</p>
              <h2 className="mt-4 font-serif text-[clamp(2.6rem,5.5vw,5.4rem)] leading-[0.92] tracking-[-0.03em]">
                {searching ? (
                  <>
                    {available} {available === 1 ? "room" : "rooms"} <em className="text-yellow-600">free</em> for your dates.
                  </>
                ) : (
                  <>
                    {rooms.length} rooms, <em className="text-yellow-600">each its own.</em>
                  </>
                )}
              </h2>
            </div>
            {searching && (
              <div className="text-right" data-reveal style={d(0.1)}>
                <p className="font-serif text-2xl">
                  {formatStayDate(checkIn!, { day: "numeric", month: "short" })} → {formatStayDate(checkOut!, { day: "numeric", month: "short", year: "numeric" })}
                </p>
                <p className={`${label} mt-2 text-navy-700/60`}>
                  {nights} night{nights > 1 ? "s" : ""} · {guests} guest{guests > 1 ? "s" : ""} ·{" "}
                  <Link href="/rooms" className="underline underline-offset-4 hover:text-yellow-700">
                    clear
                  </Link>
                </p>
              </div>
            )}
          </div>

          {rooms.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-navy-900/20 p-16 text-center">
              <p className="font-serif text-4xl">Rooms are being prepared.</p>
              <p className="mt-3 text-navy-700/70">Please check back shortly, or contact us to book directly.</p>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-2">
              {list.map((r, i) => {
                const feature = i === 0;
                return (
                  <div key={r.id} data-reveal style={d((i % 2) * 0.08)} className={feature ? "lg:col-span-2" : ""}>
                    <TiltCard strength={feature ? 3 : 5} className="rounded-[28px]">
                      <article
                        className={`overflow-hidden rounded-[28px] bg-navy-900 text-sand-50 shadow-[0_40px_80px_-40px_rgba(10,26,41,0.6)] ${feature ? "lg:grid lg:grid-cols-[1.35fr_1fr]" : ""} ${
                          searching && !r.ok ? "opacity-60 saturate-50" : ""
                        }`}
                      >
                        <Link href={q(r)} className={`relative block overflow-hidden ${feature ? "aspect-[4/3] lg:aspect-auto lg:min-h-[520px]" : "aspect-[4/3]"}`}>
                          <Image
                            src={r.image_url!}
                            alt={r.name}
                            fill
                            sizes={feature ? "(min-width:1024px) 60vw, 100vw" : "(min-width:1024px) 48vw, 100vw"}
                            quality={72}
                            className="object-cover transition-transform duration-[1400ms] ease-out group-hover/tilt:scale-[1.06]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-navy-950/20" />
                          <span className="absolute left-5 top-5 font-serif text-[clamp(3.5rem,7vw,6rem)] italic leading-none text-sand-50/90 [text-shadow:0_4px_30px_rgba(0,0,0,0.35)]">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          {searching && (
                            <span
                              className={`absolute right-5 top-5 rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] backdrop-blur ${
                                r.ok ? "bg-emerald-500/85 text-white" : "bg-navy-950/75 text-sand-100"
                              }`}
                            >
                              {r.ok ? "Available" : !r.fits ? `Sleeps ${r.capacity}` : "Booked"}
                            </span>
                          )}
                        </Link>

                        <div className={`flex flex-col justify-between gap-8 p-7 sm:p-9 ${feature ? "lg:p-12" : ""}`}>
                          <div>
                            <div className={`flex items-center gap-3 text-yellow-300 ${label}`}>
                              <Users size={13} /> Up to {r.capacity} guests
                            </div>
                            <h3 className={`mt-4 font-serif leading-[0.92] tracking-[-0.02em] ${feature ? "text-[clamp(2.8rem,4.6vw,4.6rem)]" : "text-[clamp(2.4rem,3.4vw,3.4rem)]"}`}>{r.name}</h3>
                            {r.description && <p className="mt-4 max-w-md text-[15px] leading-relaxed text-sand-100/70">{r.description}</p>}
                            <ul className="mt-6 flex flex-wrap gap-2">
                              {r.amenities.slice(0, feature ? 6 : 4).map((a) => (
                                <li key={a} className="rounded-full border border-sand-50/15 px-3 py-1.5 text-[12px] text-sand-100/80">
                                  {a}
                                </li>
                              ))}
                            </ul>
                          </div>

                          <div className="flex flex-wrap items-end justify-between gap-5 border-t border-sand-50/10 pt-6">
                            <div>
                              <p className="font-serif text-[clamp(2.2rem,3.2vw,3rem)] leading-none">
                                {formatKES(r.price)}
                                <span className="ml-2 font-sans text-[12px] text-sand-100/55">/ night</span>
                              </p>
                              {searching && r.ok && (
                                <p className={`${label} mt-2 text-yellow-300`}>
                                  {formatKES(r.price * nights)} for {nights} night{nights > 1 ? "s" : ""}
                                </p>
                              )}
                            </div>
                            <Link
                              href={q(r)}
                              aria-disabled={searching && !r.ok}
                              className="group/btn inline-flex items-center gap-3 rounded-full bg-sand-50 py-3 pl-5 pr-2.5 text-sm font-semibold text-navy-900 transition hover:bg-yellow-300"
                            >
                              {searching && !r.ok ? "Other dates" : "Reserve"}
                              <span className="grid h-8 w-8 place-items-center rounded-full bg-navy-900 text-sand-50 transition-transform duration-500 group-hover/btn:rotate-[-45deg]">
                                <ArrowRight size={15} />
                              </span>
                            </Link>
                          </div>
                        </div>
                      </article>
                    </TiltCard>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
