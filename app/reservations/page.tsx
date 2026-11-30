import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getMyStays, type Stay } from "@/lib/stays";
import { getProfile } from "@/lib/session";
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
          <span className="absolute -top-3 left-[-12px] hidden h-6 w-6 rounded-full bg-[#fbf8f3] sm:-left-3 sm:top-[-12px] sm:block" />
          <span className="absolute -bottom-3 left-[-12px] hidden h-6 w-6 rounded-full bg-[#fbf8f3] sm:-left-3 sm:bottom-[-12px] sm:block" />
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

  const next = upcoming.slice().sort((a, b) => a.check_in_date.localeCompare(b.check_in_date))[0];
  const daysToGo = next ? Math.max(0, Math.round((Date.parse(next.check_in_date) - Date.parse(today)) / 86400000)) : null;
  const nights = upcoming.reduce((n, s) => n + (s.nights || 0), 0);

  return (
    <div className="bg-sand-100 text-navy-900">
      <section className="relative isolate overflow-hidden bg-navy-950 text-sand-50">
        <div className="absolute inset-0 -z-10">
          <Image src={next?.rooms?.image_url || "/images/rooms.jpg"} alt="" fill priority sizes="100vw" quality={65} className="animate-kenburns object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-950/50 to-navy-950" />
        </div>
        <div className="grain pointer-events-none absolute inset-0 overflow-hidden" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-5 pb-14 pt-32 sm:px-8 md:pb-20 md:pt-40">
          <p className={`fade-in ${label} text-yellow-300`} style={{ ["--d" as string]: "0.2s" }}>
            (My stays)
          </p>
          <h1 className="mt-4 font-serif text-[clamp(3.6rem,10vw,9rem)] leading-[0.84] tracking-[-0.045em]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="rise block" style={{ ["--d" as string]: "0.1s" }}>
                {first ? (
                  <>
                    Karibu, <em className="text-yellow-300">{first}.</em>
                  </>
                ) : (
                  <>
                    Your <em className="text-yellow-300">stays.</em>
                  </>
                )}
              </span>
            </span>
          </h1>
          <dl className="fade-in mt-12 grid max-w-3xl grid-cols-3 gap-px overflow-hidden rounded-sm border border-sand-50/10 bg-sand-50/10" style={{ ["--d" as string]: "0.45s" }}>
            {[
              ["Next stay", daysToGo === null ? "—" : daysToGo === 0 ? "Today" : `${daysToGo}`, daysToGo ? (daysToGo === 1 ? "day to go" : "days to go") : next ? "check in" : "nothing booked yet"],
              ["Upcoming", String(upcoming.length), upcoming.length === 1 ? "stay" : "stays"],
              ["Nights ahead", String(nights), "by the ocean"],
            ].map(([k, v, n], i) => (
              <div key={k} className="bg-navy-950/70 p-5 backdrop-blur sm:p-7">
                <dt className={`${label} text-sand-100/50`}>{k}</dt>
                <dd className={`mt-2 font-serif text-[clamp(2.2rem,4.5vw,3.8rem)] leading-none ${i === 0 ? "italic text-yellow-300" : ""}`}>{v}</dd>
                <dd className="mt-1 text-[12px] text-sand-100/55">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="paper">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 md:py-20">
        {stays.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-navy-900/20 p-12 text-center">
            <p className="font-serif text-4xl">No stays yet.</p>
            <p className="mt-3 text-navy-700/70">Pick a room and your dates. It takes about a minute.</p>
            <Link href="/rooms" className="mt-7 inline-flex items-center gap-2 rounded-full bg-navy-900 px-6 py-3 font-semibold text-sand-50 hover:bg-navy-700">
              Browse rooms <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div className="space-y-14">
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
    </div>
  );
}
