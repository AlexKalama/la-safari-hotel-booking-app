import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getStay } from "@/lib/stays";
import { getProfile } from "@/lib/supabase/server";
import { PaymentForm } from "@/components/stays/payment-form";
import { formatKES, formatStayDate } from "@/lib/booking";

export const metadata: Metadata = { title: "Payment · La Safari Hotel" };
export const dynamic = "force-dynamic";

const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

export default async function PayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [s, me] = await Promise.all([getStay(id), getProfile()]);
  if (!s || s.user_id !== me?.id) notFound();
  if (s.payment_status === "paid") redirect(`/reservations/${s.id}`);

  return (
    <div className="paper min-h-[70svh] text-navy-900">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:py-20 lg:grid-cols-[1fr_480px]">
        <div>
          <p className={`${label} text-yellow-700`}>(Step 2 of 2 · Payment)</p>
          <h1 className="mt-4 font-serif text-[clamp(3rem,7vw,6rem)] leading-[0.88] tracking-[-0.04em]">
            Almost <em className="text-yellow-600">there.</em>
          </h1>

          {s.status === "cancelled" ? (
            <div className="mt-10 rounded-[24px] border border-navy-900/15 bg-sand-50 p-8">
              <p className="font-serif text-3xl">This hold has ended.</p>
              <p className="mt-2 text-navy-700/75">The room was released and you were not charged.</p>
              <Link href={`/rooms/${s.room_id}?in=${s.check_in_date}&out=${s.check_out_date}&adults=${s.adults}`} className="mt-6 inline-flex rounded-full bg-navy-900 px-6 py-3 font-semibold text-sand-50">
                Try these dates again
              </Link>
            </div>
          ) : (
            <div className="mt-10 overflow-hidden rounded-[26px] bg-navy-900 text-sand-50">
              <div className="relative h-44">
                <Image src={s.rooms?.image_url || "/images/room-placeholder.jpg"} alt={s.rooms?.name ?? "Room"} fill sizes="(min-width:1024px) 600px, 100vw" quality={65} className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900 to-transparent" />
              </div>
              <div className="space-y-3 p-7 text-[15px]">
                <p className="font-serif text-3xl">{s.rooms?.name}</p>
                <p className="text-sand-100/75">
                  {formatStayDate(s.check_in_date)} → {formatStayDate(s.check_out_date)} · {s.nights} night{s.nights > 1 ? "s" : ""}
                </p>
                <p className="text-sand-100/75">
                  {s.adults + s.children} guest{s.adults + s.children > 1 ? "s" : ""} · {s.packages?.name ?? "Room only"}
                </p>
                <div className="flex items-end justify-between border-t border-sand-50/10 pt-4">
                  <span className={`${label} text-yellow-300`}>Total</span>
                  <span className="font-serif text-4xl">{formatKES(s.total_price)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {s.status === "pending" && (
          <div className="lg:pt-16">
            <PaymentForm bookingId={s.id} total={Number(s.total_price)} holdUntil={s.hold_expires_at} defaultPhone={s.guest_phone ?? me?.phone ?? ""} defaultName={s.guest_name} />
          </div>
        )}
      </div>
    </div>
  );
}
