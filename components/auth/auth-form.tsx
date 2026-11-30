"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { firebaseAuth, startSession } from "@/lib/firebase/client";
import { useSession } from "@/context/user-role";

type Mode = "sign-in" | "sign-up" | "forgot";

const field =
  "peer w-full rounded-xl border border-sand-50/15 bg-navy-950/50 px-4 pb-2.5 pt-6 text-[15px] text-sand-50 outline-none transition placeholder:text-transparent focus:border-yellow-400/70 focus:bg-navy-950/70 focus:ring-4 focus:ring-yellow-500/15";
const floating =
  "pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-sand-100/55 transition-all peer-placeholder-shown:top-[1.05rem] peer-placeholder-shown:text-[13px] peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-[0.25em] peer-focus:text-yellow-300";

function Field(props: React.InputHTMLAttributes<HTMLInputElement> & { label: string; right?: React.ReactNode }) {
  const { label, right, id, ...rest } = props;
  return (
    <div className="relative">
      <input id={id} placeholder={label} className={field} {...rest} />
      <label htmlFor={id} className={floating}>
        {label}
      </label>
      {right && <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>}
    </div>
  );
}

export function AuthForm({ initial }: { initial: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const nextRaw = params?.get("next") || "/rooms";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/rooms";

  const [mode, setMode] = useState<Mode>(initial);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(params?.get("error") ?? null);
  const [sent, setSent] = useState<null | "confirm" | "reset">(null);
  const card = useRef<HTMLDivElement>(null);
  const { user, isLoading } = useSession();
  useEffect(() => {
    if (!isLoading && user && !busy) router.replace(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, user]);

  // gentle 3D tilt toward the pointer
  const onMove = (e: React.PointerEvent) => {
    const el = card.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(1100px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg)`;
    el.style.setProperty("--gx", `${(x + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(y + 0.5) * 100}%`);
  };
  const onLeave = () => {
    if (card.current) card.current.style.transform = "";
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") || "").trim().toLowerCase();
    const password = String(f.get("password") || "");
    setBusy(true);
    try {
      const auth = firebaseAuth();
      if (mode === "forgot") {
        await sendPasswordResetEmail(auth, email).catch((e) => {
          // don't reveal whether an account exists
          if (!/user-not-found/.test(String(e?.code))) throw e;
        });
        setSent("reset");
        return;
      }
      if (mode === "sign-up") {
        const full_name = String(f.get("full_name") || "").trim();
        const phone = String(f.get("phone") || "").trim();
        if (full_name.length < 2) throw new Error("Please add your full name.");
        if (password.length < 8) throw new Error("Use at least 8 characters for your password.");
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: full_name }).catch(() => {});
        await startSession(await cred.user.getIdToken(), { full_name, phone });
      } else {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        await startSession(await cred.user.getIdToken());
      }
      router.replace(next);
      router.refresh();
    } catch (err: unknown) {
      const code = String((err as { code?: string })?.code ?? "");
      const msg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(
        /invalid-credential|wrong-password|user-not-found|invalid-login/.test(code)
          ? "That email and password don't match. Try again or reset your password."
          : /email-already-in-use/.test(code)
            ? "There's already an account with this email. Sign in instead."
            : /weak-password/.test(code)
              ? "Choose a stronger password (at least 8 characters)."
              : /invalid-email/.test(code)
                ? "That email address doesn't look right."
                : /too-many-requests/.test(code)
                  ? "Too many attempts. Please wait a minute and try again."
                  : /network-request-failed/.test(code)
                    ? "You seem to be offline. Check your connection."
                    : /operation-not-allowed|configuration-not-found/.test(code)
                      ? "Sign-in isn't switched on for this site yet."
                      : msg.replace(/^Firebase: /, "")
      );
    } finally {
      setBusy(false);
    }
  }

  const title = { "sign-in": "Welcome back.", "sign-up": "Create your account.", forgot: "Reset your password." }[mode];
  const sub = {
    "sign-in": "Sign in to reserve rooms and manage your stays.",
    "sign-up": "One account for bookings, payments and your stay history.",
    forgot: "Enter your email and we'll send you a secure link.",
  }[mode];

  return (
    <div
      ref={card}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="relative w-full max-w-[440px] rounded-[28px] border border-sand-50/12 bg-navy-900/55 p-7 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)] backdrop-blur-2xl transition-transform duration-300 ease-out will-change-transform sm:p-9"
      style={{ backgroundImage: "radial-gradient(500px circle at var(--gx,50%) var(--gy,0%), rgba(210,176,140,0.12), transparent 45%)" }}
    >
      {sent ? (
        <div className="py-6 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-yellow-600/20 text-yellow-300">
            <MailCheck size={28} />
          </span>
          <h2 className="mt-6 font-serif text-4xl text-sand-50">Check your inbox.</h2>
          <p className="mx-auto mt-3 max-w-xs text-[14px] leading-relaxed text-sand-100/70">
            {sent === "confirm"
              ? "Your account is ready."
              : "If an account exists for that email, a reset link is on its way. Follow it, then sign in with your new password."}
          </p>
          <button onClick={() => (setSent(null), setMode("sign-in"))} className="mt-8 text-sm font-semibold text-yellow-300 underline-offset-4 hover:underline">
            Back to sign in
          </button>
        </div>
      ) : (
        <>
          {mode !== "forgot" && (
            <div className="mb-8 grid grid-cols-2 rounded-full border border-sand-50/12 bg-navy-950/50 p-1 text-sm font-semibold" role="tablist">
              {(["sign-in", "sign-up"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => (setMode(m), setError(null))}
                  className={`rounded-full py-2.5 transition ${mode === m ? "bg-sand-50 text-navy-900 shadow" : "text-sand-100/70 hover:text-sand-50"}`}
                >
                  {m === "sign-in" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>
          )}

          <h2 className="font-serif text-[2.6rem] leading-[0.95] tracking-[-0.02em] text-sand-50">{title}</h2>
          <p className="mt-3 text-[14px] leading-relaxed text-sand-100/65">{sub}</p>

          <form onSubmit={submit} className="mt-8 space-y-3.5" noValidate={false}>
            {mode === "sign-up" && (
              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field id="full_name" name="full_name" label="Full name" autoComplete="name" required />
                <Field id="phone" name="phone" label="Phone" autoComplete="tel" type="tel" inputMode="tel" />
              </div>
            )}
            <Field id="email" name="email" type="email" label="Email address" autoComplete="email" required />
            {mode !== "forgot" && (
              <Field
                id="password"
                name="password"
                type={show ? "text" : "password"}
                label="Password"
                autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                minLength={mode === "sign-up" ? 8 : undefined}
                required
                right={
                  <button type="button" onClick={() => setShow((s) => !s)} className="grid h-9 w-9 place-items-center rounded-full text-sand-100/60 hover:text-sand-50" aria-label={show ? "Hide password" : "Show password"}>
                    {show ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                }
              />
            )}

            {mode === "sign-in" && (
              <div className="flex justify-end">
                <button type="button" onClick={() => (setMode("forgot"), setError(null))} className="text-[13px] text-sand-100/60 underline-offset-4 hover:text-sand-50 hover:underline">
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="group mt-2 flex w-full items-center justify-between rounded-full bg-yellow-600 py-3.5 pl-6 pr-2 text-[15px] font-semibold text-sand-50 shadow-[0_18px_40px_-14px_rgba(143,93,58,0.9)] transition hover:bg-yellow-500 disabled:opacity-60"
            >
              {mode === "sign-in" ? "Sign in" : mode === "sign-up" ? "Create account" : "Send reset link"}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-950/90 transition-transform duration-500 group-hover:rotate-[-45deg]">
                {busy ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
              </span>
            </button>
          </form>

          {mode === "forgot" ? (
            <button onClick={() => (setMode("sign-in"), setError(null))} className="mt-6 text-[13px] text-sand-100/60 hover:text-sand-50">
              ← Back to sign in
            </button>
          ) : (
            <p className="mt-7 text-center text-[12px] leading-relaxed text-sand-100/45">
              By continuing you agree to our booking terms. <Link href="/contact" className="underline underline-offset-2 hover:text-sand-100">Questions?</Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}
