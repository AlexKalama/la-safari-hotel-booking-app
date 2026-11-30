import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Check, Users } from "lucide-react";
import { BookingPanel } from "@/components/rooms/booking-panel";
import { ScrollFx } from "@/components/landing/scroll-fx";
import { getBusy, getPackages, getRoom, getRooms } from "@/lib/rooms";
import { getProfile } from "@/lib/session";
import { formatKES } from "@/lib/booking";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await getRoom((await params).id);
  return { title: room ? `${room.name} · La Safari Hotel` : "Room · La Safari Hotel" };
}

const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";
const d = (s: number) => ({ ["--d" as string]: `${s}s` }) as React.CSSProperties;

export default async function RoomPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const [room, packages, busy, profile, all] = await Promise.all([getRoom(id), getPackages(), getBusy(id), getProfile(), getRooms()]);
  if (!room) notFound();
  const others = all.filter((r) => r.id !== room.id).slice(0, 3);

  return (
    <div className="bg-navy-950 text-navy-900">
      <ScrollFx />
      <section data-hero className="relative isolate h-[88svh] min-h-[560px] overflow-hidden text-sand-50">
        <div className="curtain curtain-top" aria-hidden />
        <div className="curtain curtain-bottom" aria-hidden />
        <div className="absolute inset-0 -z-10 will-change-transform" style={{ transform: "translate3d(0, calc(var(--sy, 0) * 0.3px), 0)" }}>
          <Image src={room.image_url!} alt={room.name} fill priority sizes="100vw" quality={75} className="animate-kenburns object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/25 to-navy-950/60" />
        </div>
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
        <div className="relative mx-auto flex h-full max-w-[96rem] flex-col justify-between px-5 pb-10 pt-28 sm:px-8 sm:pt-32" style={{ opacity: "calc(1 - var(--sy, 0) / 600)" }}>
          <Link href="/rooms" className={`fade-in inline-flex w-max items-center gap-2 rounded-full border border-sand-50/20 bg-navy-950/40 px-4 py-2 backdrop-blur transition hover:bg-navy-950/70 ${label} text-sand-100`} style={d(1.3)}>
            <ArrowLeft size={13} /> All rooms
          </Link>
          <div>
            <p className={`fade-in ${label} flex items-center gap-3 text-yellow-300`} style={d(1.35)}>
              <Users size={13} /> Up to {room.capacity} guests · La Safari · Mombasa
            </p>
            <h1 className="mt-4 font-serif text-[clamp(3.6rem,13vw,13rem)] leading-[0.82] tracking-[-0.05em]">
              {room.name.split(" ").map((w, i, a) => (
                <span key={i} className="block overflow-hidden pb-[0.06em]">
                  <span className={`rise block ${i === a.length - 1 && a.length > 1 ? "italic text-yellow-300" : ""}`} style={d(1.0 + i * 0.12)}>
                    {w}
                  </span>
                </span>
              ))}
            </h1>
          </div>
        </div>
      </section>

      <div className="border-y border-sand-50/10 bg-navy-950 text-sand-50">
        <dl className="mx-auto grid max-w-[96rem] grid-cols-2 divide-sand-50/10 px-5 sm:px-8 md:grid-cols-4 md:divide-x">
          {[
            ["From", formatKES(room.price), "a night"],
            ["Sleeps", String(room.capacity), room.capacity > 1 ? "guests" : "guest"],
            ["Cancel", "48 h", "free before check-in"],
            ["Pay", "M-Pesa", "or card"],
          ].map(([k, v, n], i) => (
            <div key={k} className="py-6 md:px-8 md:first:pl-0">
              <dt className={`${label} text-sand-100/45`}>{k}</dt>
              <dd className={`mt-2 font-serif text-[clamp(1.8rem,3vw,2.8rem)] leading-none ${i % 2 ? "italic text-yellow-300" : ""}`}>{v}</dd>
              <dd className="mt-1 text-[12px] text-sand-100/50">{n}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section className="paper">
        <div className="mx-auto grid max-w-[96rem] gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_minmax(0,560px)] lg:py-20 xl:grid-cols-[1fr_minmax(0,720px)]">
          <div>
            <p className={`${label} text-yellow-700`}>(The room)</p>
            <p className="mt-5 max-w-2xl font-serif text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.08] tracking-[-0.02em]" data-reveal>{room.description || "A calm room on the Swahili coast."}</p>

            {room.amenities.length > 0 && (
              <div className="mt-12">
                <p className={`${label} text-yellow-700`}>(In the room)</p>
                <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">
                  {room.amenities.map((a) => (
                    <li key={a} className="flex items-center gap-3 border-b border-navy-900/10 py-3.5 text-[15px]">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-navy-900 text-sand-50">
                        <Check size={13} />
                      </span>
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              {[
                ["Free cancellation", "Up to 48 hours before check-in, refunded in full."],
                ["Pay securely", "M-Pesa or card. Your room is held while you pay."],
                ["Instant confirmation", "Confirmed the moment your payment goes through."],
              ].map(([t, s]) => (
                <div key={t} className="border-t-2 border-yellow-600 pt-4" data-reveal>
                  <p className="font-serif text-2xl">{t}</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-navy-700/75">{s}</p>
                </div>
              ))}
            </div>

            {others.length > 0 && (
              <div className="mt-16">
                <p className={`${label} text-yellow-700`}>(You might also like)</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  {others.map((r) => (
                    <Link key={r.id} href={`/rooms/${r.id}`} className="group relative block aspect-[3/4] overflow-hidden rounded-sm bg-navy-900 text-sand-50" data-reveal>
                      <Image src={r.image_url!} alt={r.name} fill sizes="(min-width:640px) 22vw, 100vw" quality={65} className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/10 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <p className="font-serif text-[1.9rem] leading-[0.95] transition-transform duration-500 group-hover:-translate-y-1">{r.name}</p>
                        <p className={`${label} mt-2 flex items-center justify-between text-yellow-300`}>
                          {formatKES(r.price)} / night <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:rotate-45" />
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:sticky lg:top-24 lg:self-start">
            <BookingPanel
              room={{ id: room.id, name: room.name, price: room.price, capacity: room.capacity }}
              packages={packages}
              busy={busy.map((b) => ({ check_in_date: b.check_in_date, check_out_date: b.check_out_date }))}
              initial={{ in: sp.in, out: sp.out, adults: sp.adults, children: sp.children, pkg: sp.pkg }}
              signedIn={Boolean(profile)}
              defaultName={profile?.full_name ?? ""}
              defaultPhone={profile?.phone ?? ""}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
