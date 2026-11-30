"use client";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { DayPicker, type DateRange } from "react-day-picker";
import { ArrowRight, Loader2, Minus, Plus, ShieldCheck } from "lucide-react";
import { createBooking } from "@/app/actions/booking";
import { HOLD_MINUTES, addDays, formatKES, formatStayDate, fromISODate, isISODate, nightsBetween, priceFor, toISODate } from "@/lib/booking";

type Pkg = { id: string; name: string; description: string | null; price_addon: number };
type Busy = { check_in_date: string; check_out_date: string };

export function BookingPanel(props: {
  room: { id: string; name: string; price: number; capacity: number };
  packages: Pkg[];
  busy: Busy[];
  initial: { in?: string; out?: string; adults?: string; children?: string; pkg?: string };
  signedIn: boolean;
  defaultName: string;
  defaultPhone: string;
}) {
  const { room, packages, busy, initial, signedIn } = props;
  const today = toISODate(new Date());

  // every taken night, as YYYY-MM-DD
  const busyNights = useMemo(() => {
    const s = new Set<string>();
    for (const b of busy) for (let n = b.check_in_date; n < b.check_out_date; n = addDays(n, 1)) s.add(n);
    return s;
  }, [busy]);

  const validStart = (iso: string) => iso >= today && !busyNights.has(iso);
  const startOk = isISODate(initial.in) && validStart(initial.in!);
  const [from, setFrom] = useState<string | null>(startOk ? initial.in! : null);
  const [to, setTo] = useState<string | null>(() => {
    if (!startOk || !isISODate(initial.out) || initial.out! <= initial.in!) return null;
    for (let n = initial.in!; n < initial.out!; n = addDays(n, 1)) if (busyNights.has(n)) return null;
    return initial.out!;
  });
  const [adults, setAdults] = useState(Math.min(room.capacity, Math.max(1, Number(initial.adults) || Math.min(2, room.capacity))));
  const [children, setChildren] = useState(Math.max(0, Math.min(room.capacity - adults, Number(initial.children) || 0)));
  const [pkgId, setPkgId] = useState<string | null>(packages.find((p) => p.id === initial.pkg)?.id ?? packages[0]?.id ?? null);
  const [name, setName] = useState(props.defaultName);
  const [phone, setPhone] = useState(props.defaultPhone);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [months, setMonths] = useState(1);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const set = () => setMonths(mq.matches ? 2 : 1);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // keep the choice in the address bar: refresh, share or sign in and nothing is lost
  const query = useMemo(() => {
    const p = new URLSearchParams();
    if (from) p.set("in", from);
    if (to) p.set("out", to);
    p.set("adults", String(adults));
    if (children) p.set("children", String(children));
    if (pkgId) p.set("pkg", pkgId);
    return p.toString();
  }, [from, to, adults, children, pkgId]);
  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}?${query}`);
  }, [query]);

  // the last possible check-out once a check-in is picked: the next taken night (that morning is fine)
  const limit = useMemo(() => {
    if (!from || to) return null;
    let n = addDays(from, 1);
    for (let i = 0; i < 30; i++, n = addDays(n, 1)) if (busyNights.has(n)) return n;
    return addDays(from, 30);
  }, [from, to, busyNights]);

  const disabled = (day: Date) => {
    const iso = toISODate(day);
    if (iso < today) return true;
    if (limit && iso > from! && iso <= limit) return false; // choosing check-out
    if (limit && iso > limit) return true;
    return busyNights.has(iso);
  };

  const onDayClick = (day: Date, mods: { disabled?: boolean }) => {
    if (mods.disabled) return;
    const iso = toISODate(day);
    setError(null);
    if (!from || to || iso <= from) {
      if (!validStart(iso)) return;
      setFrom(iso);
      setTo(null);
    } else setTo(iso);
  };

  const nights = from && to ? nightsBetween(from, to) : 0;
  const pkg = packages.find((p) => p.id === pkgId);
  const { perNight, total } = priceFor(room.price, pkg?.price_addon ?? 0, Math.max(nights, 1));
  const ready = nights > 0 && name.trim().length > 1;
  const selected: DateRange | undefined = from ? { from: fromISODate(from), to: to ? fromISODate(to) : undefined } : undefined;

  const reserve = () => {
    if (!ready) return setError(nights ? "Add the name the booking is under." : "Choose your check-in and check-out dates.");
    start(async () => {
      const r = await createBooking({ roomId: room.id, packageId: pkgId, checkIn: from!, checkOut: to!, adults, children, guestName: name, guestPhone: phone, specialRequests: notes });
      if (r && "error" in r) setError(r.error);
    });
  };

  const stepper = (labelText: string, value: number, set: (n: number) => void, min: number, max: number) => (
    <div className="flex items-center justify-between rounded-2xl border border-navy-900/10 bg-white/60 px-4 py-3">
      <div>
        <p className="text-sm font-semibold">{labelText}</p>
        <p className="text-[11px] text-navy-700/60">{labelText === "Adults" ? "13 and over" : "Under 13"}</p>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Fewer ${labelText.toLowerCase()}`} disabled={value <= min} onClick={() => set(value - 1)} className="grid h-8 w-8 place-items-center rounded-full border border-navy-900/20 transition hover:bg-navy-900 hover:text-sand-50 disabled:opacity-30">
          <Minus size={14} />
        </button>
        <span className="w-5 text-center font-serif text-xl tabular-nums">{value}</span>
        <button type="button" aria-label={`More ${labelText.toLowerCase()}`} disabled={value >= max} onClick={() => set(value + 1)} className="grid h-8 w-8 place-items-center rounded-full border border-navy-900/20 transition hover:bg-navy-900 hover:text-sand-50 disabled:opacity-30">
          <Plus size={14} />
        </button>
      </div>
    </div>
  );

  const label = "text-[10px] font-semibold uppercase tracking-[0.35em] text-yellow-700";

  return (
    <div className="rounded-[28px] border border-navy-900/10 bg-sand-50 p-5 text-navy-900 shadow-[0_40px_90px_-40px_rgba(10,26,41,0.45)] sm:p-7">
      <div className="flex items-end justify-between gap-4">
        <p className="font-serif text-4xl leading-none">
          {formatKES(room.price)}
          <span className="ml-2 font-sans text-xs text-navy-700/60">/ night</span>
        </p>
        <p className="text-right text-[12px] text-navy-700/70">Sleeps up to {room.capacity}</p>
      </div>

      {/* dates */}
      <div className="mt-6 grid grid-cols-2 overflow-hidden rounded-2xl border border-navy-900/15">
        {[
          ["Check-in", from],
          ["Check-out", to],
        ].map(([l, v], i) => (
          <div key={l} className={`px-4 py-3 ${i ? "border-l border-navy-900/15" : ""} ${(i === 0 && !from) || (i === 1 && from && !to) ? "bg-yellow-100/70" : ""}`}>
            <p className={label}>{l}</p>
            <p className="mt-1 font-serif text-xl">{v ? formatStayDate(v, { weekday: "short", day: "numeric", month: "short" }) : "Select"}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto">
        <DayPicker
          mode="range"
          selected={selected}
          onDayClick={onDayClick}
          disabled={disabled}
          numberOfMonths={months}
          fromMonth={new Date()}
          toMonth={fromISODate(addDays(today, 540))}
          defaultMonth={from ? fromISODate(from) : new Date()}
          showOutsideDays={false}
          modifiers={{ busy: (d: Date) => busyNights.has(toISODate(d)) }}
          modifiersClassNames={{ busy: "line-through decoration-yellow-700/60" }}
          classNames={{
            months: "flex flex-col gap-6 xl:flex-row",
            month: "space-y-3",
            caption: "flex items-center justify-between px-1",
            caption_label: "font-serif text-xl",
            nav: "flex gap-1",
            nav_button: "grid h-8 w-8 place-items-center rounded-full border border-navy-900/15 hover:bg-navy-900 hover:text-sand-50 disabled:opacity-20",
            table: "w-full border-collapse",
            head_row: "flex",
            head_cell: "w-10 text-[10px] font-semibold uppercase tracking-widest text-navy-700/50",
            row: "mt-1 flex w-full",
            cell: "relative h-10 w-10 p-0 text-center",
            day: "h-10 w-10 rounded-full text-sm tabular-nums transition hover:bg-yellow-100 disabled:pointer-events-none",
            day_selected: "!bg-navy-900 !text-sand-50",
            day_range_middle: "!rounded-none !bg-yellow-100 !text-navy-900",
            day_range_start: "!rounded-full",
            day_range_end: "!rounded-full",
            day_today: "font-bold underline underline-offset-4",
            day_disabled: "text-navy-900/25",
          }}
        />
      </div>
      <p className="mt-1 text-[11px] text-navy-700/60">
        {from && !to ? "Now choose your check-out day." : "Struck-through nights are already taken."}
      </p>

      {/* guests */}
      <div className="mt-6 space-y-2">
        <p className={label}>Guests</p>
        {stepper("Adults", adults, (n) => (setAdults(n), setChildren((c) => Math.min(c, room.capacity - n))), 1, room.capacity - children)}
        {stepper("Children", children, setChildren, 0, room.capacity - adults)}
      </div>

      {/* packages */}
      {packages.length > 0 && (
        <div className="mt-6">
          <p className={label}>Package</p>
          <div className="mt-2 grid gap-2">
            {packages.map((p) => (
              <label key={p.id} className={`flex cursor-pointer items-start justify-between gap-4 rounded-2xl border px-4 py-3 transition ${pkgId === p.id ? "border-navy-900 bg-navy-900 text-sand-50" : "border-navy-900/12 bg-white/60 hover:border-navy-900/40"}`}>
                <input type="radio" name="pkg" className="sr-only" checked={pkgId === p.id} onChange={() => setPkgId(p.id)} />
                <span>
                  <span className="block text-sm font-semibold">{p.name}</span>
                  {p.description && <span className={`block text-[12px] ${pkgId === p.id ? "text-sand-100/70" : "text-navy-700/65"}`}>{p.description}</span>}
                </span>
                <span className="whitespace-nowrap text-[12px] font-semibold">{p.price_addon ? `+ ${formatKES(p.price_addon)}` : "Included"}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* guest details */}
      {signedIn && (
        <div className="mt-6 space-y-2">
          <p className={label}>Booking under</p>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" className="w-full rounded-2xl border border-navy-900/15 bg-white/70 px-4 py-3 text-[15px] outline-none focus:border-yellow-600" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (for arrival updates)" type="tel" autoComplete="tel" className="w-full rounded-2xl border border-navy-900/15 bg-white/70 px-4 py-3 text-[15px] outline-none focus:border-yellow-600" />
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Special requests (optional)" rows={2} className="w-full resize-none rounded-2xl border border-navy-900/15 bg-white/70 px-4 py-3 text-[15px] outline-none focus:border-yellow-600" />
        </div>
      )}

      {/* price */}
      <div className="mt-6 space-y-2 border-t border-navy-900/12 pt-5 text-[14px]">
        <div className="flex justify-between text-navy-700/80">
          <span>
            {formatKES(perNight)} × {nights || "–"} night{nights === 1 ? "" : "s"}
          </span>
          <span>{nights ? formatKES(total) : "–"}</span>
        </div>
        {pkg && pkg.price_addon > 0 && (
          <div className="flex justify-between text-[12px] text-navy-700/60">
            <span>includes {pkg.name.toLowerCase()}</span>
            <span>{formatKES(pkg.price_addon)} / night</span>
          </div>
        )}
        <div className="flex items-end justify-between pt-2">
          <span className="font-semibold">Total</span>
          <span className="font-serif text-3xl">{nights ? formatKES(total) : "–"}</span>
        </div>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-[13px] text-red-800">
          {error}
        </p>
      )}

      {signedIn ? (
        <button
          onClick={reserve}
          disabled={pending}
          className="group mt-5 flex w-full items-center justify-between rounded-full bg-navy-900 py-3.5 pl-6 pr-2 text-[15px] font-semibold text-sand-50 transition hover:bg-navy-700 disabled:opacity-60"
        >
          {pending ? "Holding your room…" : nights ? `Reserve · ${formatKES(total)}` : "Reserve"}
          <span className="grid h-10 w-10 place-items-center rounded-full bg-yellow-500 transition-transform duration-500 group-hover:rotate-[-45deg]">
            {pending ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
          </span>
        </button>
      ) : (
        <Link
          href={`/sign-in?next=${encodeURIComponent(`/rooms/${room.id}?${query}`)}`}
          className="group mt-5 flex w-full items-center justify-between rounded-full bg-navy-900 py-3.5 pl-6 pr-2 text-[15px] font-semibold text-sand-50 transition hover:bg-navy-700"
        >
          Sign in to reserve
          <span className="grid h-10 w-10 place-items-center rounded-full bg-yellow-500 transition-transform duration-500 group-hover:rotate-[-45deg]">
            <ArrowRight size={17} />
          </span>
        </Link>
      )}
      <p className="mt-4 flex items-center justify-center gap-2 text-center text-[12px] text-navy-700/65">
        <ShieldCheck size={14} className="text-yellow-700" /> Your room is held for {HOLD_MINUTES} minutes while you pay.
      </p>
    </div>
  );
}
