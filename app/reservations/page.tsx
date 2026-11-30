import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getMyStays, type Stay } from "@/lib/stays";
import { getProfile } from "@/lib/supabase/server";
import { StatusPill } from "@/components/stays/status";
import { formatKES, formatStayDate } from "@/lib/booking";

export const metadata: Metadata = { title: "My stays · La Safari Hotel" };
export const dynamic = "force-dynamic";

const label = "text-[10px] font-semibold uppercase tracking-[0.38em]";

// A stay as a ticket: photo stub, big dates, a perforated edge and the next step.
function Ticket({ s }: { s: Stay }) {
  const live = s.status === "pending" || s.status === "confirmed";
  return (
    <Link href={s.status === "pending" ? `/reservations/${s.id}/pay` : `/reservations/${s.id}`} className="group block">
      <article className={`relative grid overflow-hidden rounded-[26px] bg-sand-50 shadow-[0_30px_70px_-40px_rgba(10,26,41,0.55)] ring-1 ring-navy-900/5 transition duration-500 group-hover:-translate-y-1 sm:grid-cols-[220px_1fr_auto] ${live ? "" : "opacity-70"}`}>
        <div className="relative aspect-[16/9] sm:aspect-auto">
          <Image src={s.rooms?.image_url || "/images/room-placeholder.jpg"} alt={s.rooms?.name ?? "Room"} fill sizes="(min-width:640px) 220px, 100vw" quality={65} className="object-cover transition-transform duration-700 group-hover:scale-105" />
        </div>
        <div className="p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-3">
            <StatusPill stay={s} />
            <span className={`${label} text-navy-700/50`}>Ref {s.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <h3 className="mt-3 font-serif text-3xl leading-tight">{s.rooms?.name ?? "Room"}</h3>
          <div className="mt-4 flex items-center gap-4">
            <div>
              <p className={`${label} text-yellow-700`}>In</p>
              <p className="font-serif text-2xl">{formatStayDate(s.check_in_date, { day: "numeric", month: "short" })}</p>
            </div>
            <span className="h-px w-10 bg-navy-900/25" />
            <div>
              <p className={`${label} text-yellow-700`}>Out</p>
              <p className="font-serif text-2xl">{formatStayDate(s.check_out_date, { day: "numeric", month: "short", year: "numeric" })}</p>
            </div>
          </div>
        </div>
        {/* perforated stub */}
        <div className="relative flex items-center justify-between gap-4 border-t border-dashed border-navy-900/20 p-6 sm:flex-col sm:items-end sm:justify-center sm:border-l sm:border-t-0 sm:px-8">
          <span className="absolute -top-3 left-[-12px] hidden h-6 w-6 rounded-full bg-sand-100 sm:-left-3 sm:top-[-12px] sm:block" />
          <span className="absolute -bottom-3 left-[-12px] hidden h-6 w-6 rounded-full bg-sand-100 sm:-left-3 sm:bottom-[-12px] sm:block" />
          <p className="font-serif text-3xl">{formatKES(s.total_price)}</p>
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
            {s.status === "pending" ? "Pay now" : "View"} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </article>
    </Link>
  );
}

export default async function MyStaysPage() {
  const [stays, me] = await Promise.all([getMyStays(), getProfile()]);
  const today = new Date().toISOString().slice(0, 10);
  const due = stays.filter((s) => s.status === "pending");
  const upcoming = stays.filter((s) => s.status === "confirmed" && s.check_out_date >= today);
  const past = stays.filter((s) => !due.includes(s) && !upcoming.includes(s)).reverse();
  const first = (me?.full_name || "").split(" ")[0];

  return (
    <div className="paper min-h-[70svh] text-navy-900">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-24">
        <p className={`${label} text-yellow-700`}>(My stays)</p>
        <h1 className="mt-4 font-serif text-[clamp(3.2rem,8vw,7.5rem)] leading-[0.86] tracking-[-0.04em]">
          {first ? (
            <>
              Karibu, <em className="text-yellow-600">{first}.</em>
            </>
          ) : (
            <>
              Your <em className="text-yellow-600">stays.</em>
            </>
          )}
        </h1>

        {stays.length === 0 ? (
          <div className="mt-14 rounded-[28px] border border-dashed border-navy-900/20 p-12 text-center">
            <p className="font-serif text-4xl">No stays yet.</p>
            <p className="mt-3 text-navy-700/70">Pick a room and your dates. It takes about a minute.</p>
            <Link href="/rooms" className="mt-7 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 font-semibold text-sand-50 hover:bg-navy-700">
              Browse rooms <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="mt-14 space-y-14">
            {[
              ["Awaiting payment", due],
              ["Upcoming", upcoming],
              ["Past & cancelled", past],
            ].map(([title, list]) =>
              (list as Stay[]).length ? (
                <section key={title as string}>
                  <p className={`${label} mb-5 text-navy-700/60`}>{title as string}</p>
                  <div className="space-y-5">
                    {(list as Stay[]).map((s) => (
                      <Ticket key={s.id} s={s} />
                    ))}
                  </div>
                </section>
              ) : null
            )}
          </div>
        )}
      </div>
    </div>
  );
}
