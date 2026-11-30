import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Check, Users } from "lucide-react";
import { BookingPanel } from "@/components/rooms/booking-panel";
import { getBusy, getPackages, getRoom, getRooms } from "@/lib/rooms";
import { getProfile } from "@/lib/supabase/server";
import { formatKES } from "@/lib/booking";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await getRoom((await params).id);
  return { title: room ? `${room.name} · La Safari Hotel` : "Room · La Safari Hotel" };
}

const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

export default async function RoomPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const [room, packages, busy, profile, all] = await Promise.all([getRoom(id), getPackages(), getBusy(id), getProfile(), getRooms()]);
  if (!room) notFound();
  const others = all.filter((r) => r.id !== room.id).slice(0, 3);

  return (
    <div className="bg-sand-100 text-navy-900">
      <section className="relative isolate h-[62svh] min-h-[420px] overflow-hidden text-sand-50">
        <Image src={room.image_url!} alt={room.name} fill priority sizes="100vw" quality={75} className="animate-kenburns object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-navy-950/40" />
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
        <div className="relative mx-auto flex h-full max-w-[96rem] flex-col justify-between px-5 py-8 sm:px-8">
          <Link href="/rooms" className={`inline-flex w-max items-center gap-2 rounded-full bg-navy-950/40 px-4 py-2 backdrop-blur ${label} text-sand-100`}>
            <ArrowLeft size={13} /> All rooms
          </Link>
          <div>
            <p className={`${label} flex items-center gap-3 text-yellow-300`}>
              <Users size={13} /> Up to {room.capacity} guests · from {formatKES(room.price)} a night
            </p>
            <h1 className="mt-4 font-serif text-[clamp(3.4rem,10vw,10rem)] leading-[0.84] tracking-[-0.045em]">{room.name}</h1>
          </div>
        </div>
      </section>

      <section className="paper">
        <div className="mx-auto grid max-w-[96rem] gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1fr_minmax(0,560px)] lg:py-20 xl:grid-cols-[1fr_minmax(0,720px)]">
          <div>
            <p className={`${label} text-yellow-700`}>(The room)</p>
            <p className="mt-5 max-w-2xl font-serif text-[clamp(1.9rem,3vw,2.8rem)] leading-[1.12]">{room.description || "A calm room on the Swahili coast."}</p>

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
                <div key={t} className="rounded-2xl border border-navy-900/10 bg-white/50 p-5">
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
                    <Link key={r.id} href={`/rooms/${r.id}`} className="group overflow-hidden rounded-2xl bg-navy-900 text-sand-50">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <Image src={r.image_url!} alt={r.name} fill sizes="(min-width:640px) 22vw, 100vw" quality={65} className="object-cover transition-transform duration-700 group-hover:scale-105" />
                      </div>
                      <div className="p-4">
                        <p className="font-serif text-2xl leading-tight">{r.name}</p>
                        <p className="mt-1 text-[12px] text-sand-100/65">{formatKES(r.price)} / night</p>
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
