"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Printer } from "lucide-react";
import { cancelMyBooking } from "@/app/actions/booking";

export function CancelStayButton({ id, paid }: { id: string; paid: boolean }) {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (!ask)
    return (
      <button onClick={() => setAsk(true)} className="rounded-full border border-navy-900/20 px-5 py-2.5 text-sm font-medium transition hover:border-red-400 hover:text-red-700">
        {paid ? "Cancel stay" : "Release this hold"}
      </button>
    );
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
      <p>{paid ? "Cancel this stay? Your payment will be refunded (simulated)." : "Release this room? Your hold will end."}</p>
      {error && <p className="mt-2 font-semibold">{error}</p>}
      <div className="mt-3 flex gap-2">
        <button
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await cancelMyBooking(id);
              if ("error" in r) setError(r.error);
              else router.refresh();
            })
          }
          className="flex items-center gap-2 rounded-full bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-60"
        >
          {pending && <Loader2 size={14} className="animate-spin" />} Yes, cancel
        </button>
        <button onClick={() => setAsk(false)} className="rounded-full px-4 py-2 font-medium">
          Keep it
        </button>
      </div>
    </div>
  );
}

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full border border-navy-900/20 px-5 py-2.5 text-sm font-medium transition hover:bg-navy-900 hover:text-sand-50 print:hidden">
      <Printer size={15} /> Print receipt
    </button>
  );
}
