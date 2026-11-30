import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Users, Search } from "lucide-react";
import { ScrollFx } from "@/components/landing/scroll-fx";
import { TiltCard } from "@/components/rooms/tilt-card";
import { RoomIndex } from "@/components/rooms/room-index";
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

      {/* ───────────── Room names, drifting ───────────── */}
      {rooms.length > 0 && (
        <div aria-hidden className="overflow-hidden border-y border-sand-50/10 bg-navy-950 py-5 text-sand-50">
          <div className="marquee">
            {[0, 1].map((k) => (
              <span key={k} className="flex shrink-0 items-center whitespace-nowrap font-serif text-[clamp(1.8rem,3.2vw,3rem)] leading-none">
                {rooms.map((r, i) => (
                  <span key={r.id} className="flex items-center">
                    <span className={i % 2 ? "italic text-yellow-300" : ""}>{r.name}</span>
                    <span className="mx-8 text-[10px] text-yellow-600">◆</span>
                  </span>
                ))}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ───────────── Results ───────────── */}
      <section className="paper relative text-navy-900">
        <div className="mx-auto max-w-[96rem] px-5 py-20 sm:px-8 md:py-28">
          <div className="mb-16 flex flex-wrap items-end justify-between gap-6 border-b border-navy-900/15 pb-8 md:mb-24">
            <div data-reveal>
              <p className={`${label} text-yellow-700`}>{searching ? "(01) — Your stay" : "(01) — The collection"}</p>
              <h2 className="mt-4 font-serif text-[clamp(2.8rem,6.5vw,6.5rem)] leading-[0.9] tracking-[-0.035em]">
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
            {searching ? (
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
            ) : (
              <p className="max-w-xs text-[14px] leading-relaxed text-navy-700/75" data-reveal style={d(0.1)}>
                Pick your dates above to see what is free, or open any room to check its calendar.
              </p>
            )}
          </div>

          {rooms.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-navy-900/20 p-16 text-center">
              <p className="font-serif text-4xl">Rooms are being prepared.</p>
              <p className="mt-3 text-navy-700/70">Please check back shortly, or contact us to book directly.</p>
            </div>
          ) : (
            <div className="space-y-24 md:space-y-36">
              {list.map((r, i) => {
                const flip = i % 2 === 1;
                const off = searching && !r.ok;
                return (
                  <article key={r.id} className={`grid items-center gap-8 lg:grid-cols-12 lg:gap-14 ${off ? "opacity-55 saturate-50" : ""}`}>
                    <div className={`lg:col-span-7 ${flip ? "lg:order-2" : ""}`} data-reveal="mask">
                      <div>
                        <TiltCard strength={3} className="rounded-sm">
                          <Link href={q(r)} className="relative block aspect-[4/3] overflow-hidden rounded-sm bg-navy-900 lg:aspect-[5/4]">
                            <Image
                              src={r.image_url!}
                              alt={r.name}
                              fill
                              sizes="(min-width:1024px) 58vw, 100vw"
                              quality={72}
                              className="object-cover transition-transform duration-[1600ms] ease-out group-hover/tilt:scale-[1.06]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-transparent" />
                            {searching && (
                              <span
                                className={`absolute right-5 top-5 rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.25em] backdrop-blur ${
                                  r.ok ? "bg-emerald-500/85 text-white" : "bg-navy-950/75 text-sand-100"
                                }`}
                              >
                                {r.ok ? "Available" : !r.fits ? `Sleeps ${r.capacity}` : "Booked"}
                              </span>
                            )}
                            <span className={`absolute bottom-5 left-5 ${label} text-sand-50/85`}>
                              {r.amenities.length ? r.amenities.slice(0, 2).join(" · ") : "La Safari · Mombasa"}
                            </span>
                          </Link>
                        </TiltCard>
                      </div>
                    </div>

                    <div className={`relative lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
                      <span
                        aria-hidden
                        className={`pointer-events-none absolute -top-[0.55em] select-none font-serif text-[clamp(7rem,14vw,13rem)] italic leading-none text-yellow-600/15 ${flip ? "right-0" : "-left-2"}`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="relative" data-reveal style={d(0.12)}>
                        <div className={`flex items-center gap-3 text-yellow-700 ${label}`}>
                          <Users size={13} /> Up to {r.capacity} guests
                        </div>
                        <h3 className="mt-4 font-serif text-[clamp(3rem,5.4vw,5.6rem)] leading-[0.88] tracking-[-0.035em]">{r.name}</h3>
                        {r.description && <p className="mt-5 max-w-md text-[16px] leading-relaxed text-navy-700/80">{r.description}</p>}
                        <ul className="mt-6 flex flex-wrap gap-2">
                          {r.amenities.slice(0, 5).map((a) => (
                            <li key={a} className="rounded-full border border-navy-900/15 bg-white/40 px-3 py-1.5 text-[12px] text-navy-700">
                              {a}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-8 flex flex-wrap items-end justify-between gap-5 border-t border-navy-900/15 pt-6">
                          <div>
                            <p className="font-serif text-[clamp(2.2rem,3vw,2.8rem)] leading-none">
                              {formatKES(r.price)}
                              <span className="ml-2 font-sans text-[12px] text-navy-700/60">/ night</span>
                            </p>
                            {searching && r.ok && (
                              <p className={`${label} mt-2 text-yellow-700`}>
                                {formatKES(r.price * nights)} for {nights} night{nights > 1 ? "s" : ""}
                              </p>
                            )}
                          </div>
                          <Link
                            href={q(r)}
                            className="group/btn inline-flex items-center gap-3 rounded-full bg-navy-900 py-3.5 pl-6 pr-2.5 text-sm font-semibold text-sand-50 transition hover:bg-yellow-700"
                          >
                            {off ? "Try other dates" : "View & reserve"}
                            <span className="grid h-8 w-8 place-items-center rounded-full bg-yellow-500 text-navy-950 transition-transform duration-500 group-hover/btn:rotate-[-45deg]">
                              <ArrowRight size={15} />
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
        <div className="carved opacity-70" />
      </section>

      {/* ───────────── At a glance ───────────── */}
      {rooms.length > 1 && (
        <section className="relative bg-navy-950 text-sand-50">
          <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-40" aria-hidden />
          <div className="relative mx-auto max-w-[96rem] px-5 py-24 sm:px-8 md:py-32">
            <div className="mb-14 flex flex-wrap items-end justify-between gap-8">
              <h2 className="font-serif text-[clamp(3.2rem,8vw,8.5rem)] leading-[0.86] tracking-[-0.045em]" data-reveal>
                At a <em className="text-yellow-300">glance.</em>
              </h2>
              <p className={`${label} max-w-[15rem] text-sand-100/60`} data-reveal style={d(0.1)}>
                (02) — Every room, lowest rate first
              </p>
            </div>
            <RoomIndex
              items={list.map((r) => ({
                id: r.id,
                name: r.name,
                image: r.image_url!,
                capacity: r.capacity,
                price: `${formatKES(r.price)} / night`,
                href: q(r),
                tag: r.amenities[0] ?? "Room",
              }))}
            />
          </div>
        </section>
      )}

      {/* ───────────── With every room ───────────── */}
      <section className="relative overflow-hidden bg-yellow-600 text-sand-50">
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden opacity-70" aria-hidden />
        <div className="relative mx-auto grid max-w-[96rem] gap-12 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className={`${label} text-navy-950/70`} data-reveal>
              (03) — With every room
            </p>
            <h2 className="mt-6 font-serif text-[clamp(3rem,7vw,7rem)] leading-[0.86] tracking-[-0.045em]" data-reveal style={d(0.06)}>
              Book with <em className="text-navy-950">ease.</em>
            </h2>
          </div>
          <div className="grid gap-px overflow-hidden rounded-sm bg-sand-50/20 sm:grid-cols-2 lg:col-span-7">
            {[
              ["30 min", "Your room is held while you pay"],
              ["48 h", "Free cancellation before check-in"],
              ["M-Pesa", "Or card, confirmed in seconds"],
              ["24/7", "Concierge for anything you need"],
            ].map(([n, t], i) => (
              <div key={t} className="bg-yellow-600 p-7 sm:p-9" data-reveal style={d(i * 0.06)}>
                <p className={`font-serif text-[clamp(2.8rem,4.4vw,4.4rem)] leading-none tracking-[-0.03em] ${i % 2 ? "italic text-navy-950" : ""}`}>{n}</p>
                <p className="mt-3 text-[14px] text-sand-50/85">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
