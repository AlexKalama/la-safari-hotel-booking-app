"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { supabaseClient } from "@/lib/supabase";
import { SandField } from "@/components/auth/sand-field";

export default function NewPasswordPage() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const pw = String(new FormData(e.currentTarget).get("password") || "");
    if (pw.length < 8) return setError("Use at least 8 characters.");
    setBusy(true);
    const { error } = await supabaseClient.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setError(error.message);
    router.replace("/reservations");
    router.refresh();
  }
  return (
    <section className="relative flex min-h-[calc(100svh-72px)] items-center justify-center overflow-hidden bg-navy-950 px-4">
      <SandField />
      <form onSubmit={save} className="relative z-10 w-full max-w-md rounded-[28px] border border-sand-50/12 bg-navy-900/60 p-8 backdrop-blur-2xl">
        <h1 className="font-serif text-4xl text-sand-50">Choose a new password.</h1>
        <input name="password" type="password" autoComplete="new-password" minLength={8} required placeholder="New password (8+ characters)" className="mt-7 w-full rounded-xl border border-sand-50/15 bg-navy-950/60 px-4 py-3.5 text-sand-50 outline-none placeholder:text-sand-100/40 focus:border-yellow-400/70" />
        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
        <button disabled={busy} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-yellow-600 py-3.5 font-semibold text-sand-50 hover:bg-yellow-500 disabled:opacity-60">
          {busy && <Loader2 size={16} className="animate-spin" />} Save password
        </button>
      </form>
    </section>
  );
}
