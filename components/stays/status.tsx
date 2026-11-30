import type { Stay } from "@/lib/stays";

export function statusOf(s: Pick<Stay, "status" | "payment_status">) {
  if (s.status === "pending") return { text: "Awaiting payment", cls: "bg-yellow-100 text-yellow-900 ring-yellow-300" };
  if (s.status === "confirmed") return { text: "Confirmed", cls: "bg-emerald-50 text-emerald-800 ring-emerald-200" };
  if (s.status === "completed") return { text: "Completed", cls: "bg-navy-50 text-navy-800 ring-navy-200" };
  return { text: s.payment_status === "refunded" ? "Cancelled · refunded" : "Cancelled", cls: "bg-neutral-100 text-neutral-600 ring-neutral-200" };
}

export function StatusPill({ stay }: { stay: Pick<Stay, "status" | "payment_status"> }) {
  const s = statusOf(stay);
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ring-1 ${s.cls}`}>{s.text}</span>;
}
