"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CreditCard, Loader2, Lock, Smartphone, Timer } from "lucide-react";
import { payBooking } from "@/app/actions/booking";
import { formatKES } from "@/lib/booking";

type Stage = "form" | "prompt" | "pin" | "authorising";

function useCountdown(until: string) {
  const [left, setLeft] = useState(() => new Date(until).getTime() - Date.now());
  useEffect(() => {
    const t = setInterval(() => setLeft(new Date(until).getTime() - Date.now()), 1000);
    return () => clearInterval(t);
  }, [until]);
  const s = Math.max(0, Math.floor(left / 1000));
  return { expired: left <= 0, text: `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`, urgent: s < 300 };
}

const brand = (n: string) => (/^4/.test(n) ? "VISA" : /^(5[1-5]|2[2-7])/.test(n) ? "Mastercard" : /^3[47]/.test(n) ? "AMEX" : "CARD");
const groups = (n: string) => n.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();

export function PaymentForm({ bookingId, total, holdUntil, defaultPhone, defaultName }: { bookingId: string; total: number; holdUntil: string; defaultPhone: string; defaultName: string }) {
  const router = useRouter();
  const { expired, text, urgent } = useCountdown(holdUntil);
  const [method, setMethod] = useState<"mpesa" | "card">("mpesa");
  const [stage, setStage] = useState<Stage>("form");
  const [error, setError] = useState<string | null>(null);
  const [phone, setPhone] = useState(defaultPhone);
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: defaultName });
  const [flip, setFlip] = useState(false);
  const digits = card.number.replace(/\s/g, "");
  const masked = useMemo(() => (groups(digits) || "•••• •••• •••• ••••").padEnd(19, "•"), [digits]);

  const finish = async (payload: Parameters<typeof payBooking>[1]) => {
    const r = await payBooking(bookingId, payload);
    if ("error" in r) {
      setStage("form");
      setError(r.error);
      return;
    }
    router.replace(`/reservations/${bookingId}?paid=1`);
    router.refresh();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (method === "mpesa") {
      if (!/^(?:\+?254|0)(?:7|1)\d{8}$/.test(phone.replace(/[\s-]/g, ""))) return setError("Enter a valid Safaricom number, for example 0712 345 678.");
      setStage("prompt");
      await new Promise((r) => setTimeout(r, 1600));
      setStage("pin");
      await new Promise((r) => setTimeout(r, 3200));
      setStage("authorising");
      await finish({ method: "mpesa", phone });
    } else {
      setStage("authorising");
      await new Promise((r) => setTimeout(r, 1800));
      await finish({ method: "card", ...card });
    }
  };

  if (expired)
    return (
      <div className="rounded-[28px] border border-navy-900/10 bg-sand-50 p-8 text-center">
        <p className="font-serif text-4xl">Your hold has expired.</p>
        <p className="mt-3 text-navy-700/75">The room was released so others can book it. You have not been charged.</p>
        <button onClick={() => router.back()} className="mt-6 rounded-full bg-navy-900 px-6 py-3 font-semibold text-sand-50">
          Choose dates again
        </button>
      </div>
    );

  const input = "w-full rounded-2xl border border-navy-900/15 bg-white/70 px-4 py-3.5 text-[15px] outline-none transition focus:border-yellow-600 focus:ring-4 focus:ring-yellow-500/15";
  const label = "text-[10px] font-semibold uppercase tracking-[0.35em] text-yellow-700";

  return (
    <div className="relative rounded-[28px] border border-navy-900/10 bg-sand-50 p-5 shadow-[0_40px_90px_-40px_rgba(10,26,41,0.45)] sm:p-8">
      <div className={`mb-6 flex items-center justify-between rounded-2xl px-4 py-3 text-sm ${urgent ? "bg-red-50 text-red-800" : "bg-yellow-100/70 text-yellow-900"}`}>
        <span className="flex items-center gap-2">
          <Timer size={16} /> Room held for you
        </span>
        <span className="font-serif text-2xl tabular-nums">{text}</span>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-full border border-navy-900/12 bg-white/60 p-1 text-sm font-semibold" role="tablist">
        {(
          [
            ["mpesa", "M-Pesa", Smartphone],
            ["card", "Card", CreditCard],
          ] as const
        ).map(([m, l, Icon]) => (
          <button key={m} type="button" role="tab" aria-selected={method === m} disabled={stage !== "form"} onClick={() => (setMethod(m), setError(null))} className={`flex items-center justify-center gap-2 rounded-full py-2.5 transition ${method === m ? "bg-navy-900 text-sand-50 shadow" : "text-navy-700 hover:text-navy-900"}`}>
            <Icon size={16} /> {l}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {method === "mpesa" ? (
          <>
            <div>
              <p className={label}>Safaricom number</p>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" className={`${input} mt-2 font-serif text-2xl tracking-wide`} disabled={stage !== "form"} />
            </div>
            <p className="text-[13px] leading-relaxed text-navy-700/75">We&apos;ll send a payment request to this phone. Enter your M-Pesa PIN there to approve {formatKES(total)}.</p>
          </>
        ) : (
          <>
            {/* live card preview */}
            <div className="mx-auto h-48 w-full max-w-sm [perspective:1200px]">
              <div className={`relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] ${flip ? "[transform:rotateY(180deg)]" : ""}`}>
                <div className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-navy-700 via-navy-900 to-yellow-900 p-5 text-sand-50 shadow-xl [backface-visibility:hidden]">
                  <div className="flex items-center justify-between">
                    <span className="h-8 w-11 rounded-md bg-gradient-to-br from-yellow-200 to-yellow-500" />
                    <span className="font-serif text-xl italic">{brand(digits)}</span>
                  </div>
                  <p className="font-mono text-xl tracking-[0.12em]">{masked}</p>
                  <div className="flex justify-between text-[11px] uppercase tracking-widest text-sand-100/80">
                    <span className="truncate pr-4">{card.name || "Name on card"}</span>
                    <span>{card.expiry || "MM/YY"}</span>
                  </div>
                </div>
                <div className="absolute inset-0 overflow-hidden rounded-2xl bg-gradient-to-br from-navy-800 to-navy-950 text-sand-50 shadow-xl [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <div className="mt-6 h-10 bg-navy-950" />
                  <div className="mx-5 mt-5 flex items-center justify-end rounded bg-sand-100 px-3 py-2 font-mono text-navy-900">{card.cvc || "•••"}</div>
                </div>
              </div>
            </div>
            <input value={groups(card.number)} onChange={(e) => setCard({ ...card, number: e.target.value })} inputMode="numeric" autoComplete="cc-number" placeholder="Card number" className={`${input} font-mono tracking-wider`} disabled={stage !== "form"} />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={card.expiry}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setCard({ ...card, expiry: v.length > 2 ? `${v.slice(0, 2)}/${v.slice(2)}` : v });
                }}
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM/YY"
                className={input}
                disabled={stage !== "form"}
              />
              <input value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} onFocus={() => setFlip(true)} onBlur={() => setFlip(false)} inputMode="numeric" autoComplete="cc-csc" placeholder="CVC" className={input} disabled={stage !== "form"} />
            </div>
            <input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} autoComplete="cc-name" placeholder="Name on card" className={input} disabled={stage !== "form"} />
            <p className="rounded-xl bg-navy-900/5 px-4 py-3 text-[12px] leading-relaxed text-navy-700/80">
              Demo payments only, no real money moves. Try <span className="font-mono">4242 4242 4242 4242</span> (any future date, any CVC), or <span className="font-mono">4000 0000 0000 0002</span> to see a decline.
            </p>
          </>
        )}

        {error && (
          <p role="alert" className="rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-[13px] text-red-800">
            {error}
          </p>
        )}

        <button disabled={stage !== "form"} className="group flex w-full items-center justify-between rounded-full bg-yellow-600 py-3.5 pl-6 pr-2 text-[15px] font-semibold text-sand-50 shadow-[0_18px_40px_-14px_rgba(143,93,58,0.9)] transition hover:bg-yellow-500 disabled:opacity-70">
          {stage === "form" ? `Pay ${formatKES(total)}` : "Processing…"}
          <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-950">{stage === "form" ? <Lock size={16} /> : <Loader2 size={16} className="animate-spin" />}</span>
        </button>
      </form>

      {/* the payment moment, staged like the real thing */}
      <AnimatePresence>
        {stage !== "form" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 z-10 grid place-items-center rounded-[28px] bg-navy-950/92 p-6 text-center text-sand-50 backdrop-blur">
            {method === "mpesa" && stage !== "authorising" ? (
              <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-56 rounded-[2.2rem] border-4 border-navy-700 bg-navy-900 p-3 shadow-2xl">
                <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-navy-700" />
                <div className="rounded-2xl bg-sand-50 p-4 text-left text-navy-900">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-700">M-PESA</p>
                  {stage === "prompt" ? (
                    <p className="mt-2 flex items-center gap-2 text-[13px]">
                      <Loader2 size={14} className="animate-spin" /> Sending request…
                    </p>
                  ) : (
                    <>
                      <p className="mt-2 text-[12px] leading-snug">Pay {formatKES(total)} to LA SAFARI HOTEL?</p>
                      <p className="mt-3 text-[10px] uppercase tracking-widest text-navy-700/60">Enter PIN</p>
                      <div className="mt-1 flex gap-1.5">
                        {[0, 1, 2, 3].map((i) => (
                          <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 + i * 0.45 }} className="h-3 w-3 rounded-full bg-navy-900" />
                        ))}
                      </div>
                    </>
                  )}
                </div>
                <p className="mt-3 text-[11px] text-sand-100/70">{stage === "prompt" ? "Check your phone" : "Approving on your phone…"}</p>
              </motion.div>
            ) : (
              <div>
                <Loader2 size={34} className="mx-auto animate-spin text-yellow-300" />
                <p className="mt-4 font-serif text-3xl">{method === "mpesa" ? "Confirming with M-Pesa…" : "Authorising with your bank…"}</p>
                <p className="mt-2 text-sm text-sand-100/70">Please don&apos;t close this page.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
