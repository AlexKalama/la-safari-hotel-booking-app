import Link from "next/link";
import { db } from "@/lib/firebase/admin";
import { effective, toStay } from "@/lib/stays";
import { formatKES, formatStayDate } from "@/lib/booking";
import { StatusPill } from "@/components/stays/status";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const [bSnap, rSnap] = await Promise.all([db().collection("bookings").get(), db().collection("rooms").get()]);
  const all = bSnap.docs.map((d) => effective(toStay(d.id, d.data())));
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(new Date());
  const paid = all.filter((b) => b.payment_status === "paid");
  const live = all.filter((b) => b.status === "confirmed");
  const arrivals = live.filter((b) => b.check_in_date === today);
  const departures = live.filter((b) => b.check_out_date === today);
  const inHouse = live.filter((b) => b.check_in_date <= today && b.check_out_date > today);
  const pending = all.filter((b) => b.status === "pending");
  const rooms = rSnap.size;

  // revenue for the last six months, by payment date
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - (5 - i));
    return d.toISOString().slice(0, 7);
  });
  const revenue = months.map((m) => paid.filter((b) => (b.paid_at ?? "").startsWith(m)).reduce((s, b) => s + b.total_price, 0));
  const peak = Math.max(1, ...revenue);

  const stats = [
    ["Revenue (paid)", formatKES(paid.reduce((s, b) => s + b.total_price, 0))],
    ["In house tonight", `${inHouse.length} / ${rooms} rooms`],
    ["Arrivals today", String(arrivals.length)],
    ["Departures today", String(departures.length)],
    ["Awaiting payment", String(pending.length)],
    ["Confirmed stays", String(live.length)],
  ];
  const recent = [...all].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 8);

  return (
    <div className="text-navy-900">
      <h1 className="font-serif text-5xl">Overview</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([k, v]) => (
          <div key={k} className="rounded-3xl bg-white p-6 ring-1 ring-navy-900/5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-navy-700/60">{k}</p>
            <p className="mt-2 font-serif text-4xl">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_1.2fr]">
        <div className="rounded-3xl bg-navy-900 p-6 text-sand-50">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-yellow-300">Revenue, last 6 months</p>
          <div className="mt-6 flex h-48 items-end gap-3">
            {revenue.map((v, i) => (
              <div key={months[i]} className="flex flex-1 flex-col items-center gap-2">
                <span className="text-[10px] text-sand-100/70">{v ? `${Math.round(v / 1000)}k` : ""}</span>
                <div className="w-full rounded-t-lg bg-gradient-to-t from-yellow-700 to-yellow-400" style={{ height: `${Math.max(3, (v / peak) * 100)}%` }} />
                <span className="text-[10px] uppercase tracking-widest text-sand-100/60">{new Date(months[i] + "-01").toLocaleDateString("en-GB", { month: "short" })}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-navy-900/5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-navy-700/60">Latest bookings</p>
            <Link href="/admin/bookings" className="text-sm font-semibold underline-offset-4 hover:underline">
              All bookings →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-navy-900/5">
            {recent.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-medium">
                    {b.guest_name} · {b.rooms?.name}
                  </p>
                  <p className="text-navy-700/60">
                    {formatStayDate(b.check_in_date, { day: "numeric", month: "short" })} → {formatStayDate(b.check_out_date, { day: "numeric", month: "short" })} · {formatKES(b.total_price)}
                  </p>
                </div>
                <StatusPill stay={b} />
              </div>
            ))}
            {!recent.length && <p className="py-6 text-sm text-navy-700/60">No bookings yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
