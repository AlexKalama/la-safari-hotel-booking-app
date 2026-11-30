"use client";
import { useActionState, useRef, useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { sendMessage } from "@/app/actions/contact";
import { TOPICS, type ContactState } from "@/lib/contact";

const field =
  "peer w-full rounded-xl border border-sand-50/15 bg-navy-950/50 px-4 pb-2.5 pt-6 text-[15px] text-sand-50 outline-none transition placeholder:text-transparent focus:border-yellow-400/70 focus:bg-navy-950/70 focus:ring-4 focus:ring-yellow-500/15";
const floating =
  "pointer-events-none absolute left-4 top-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-sand-100/55 transition-all peer-placeholder-shown:top-[1.05rem] peer-placeholder-shown:text-[13px] peer-placeholder-shown:normal-case peer-placeholder-shown:tracking-normal peer-focus:top-2 peer-focus:text-[10px] peer-focus:uppercase peer-focus:tracking-[0.25em] peer-focus:text-yellow-300";

function Field({ label, textarea, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; textarea?: boolean }) {
  return (
    <div className="relative">
      {textarea ? <textarea placeholder={label} rows={5} className={`${field} resize-none`} {...rest} /> : <input placeholder={label} className={field} {...rest} />}
      <label htmlFor={rest.id} className={floating}>
        {label}
      </label>
    </div>
  );
}

export function ContactForm({ defaultTopic }: { defaultTopic?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { ok: false });
  const [topic, setTopic] = useState<string>(TOPICS.includes(defaultTopic as (typeof TOPICS)[number]) ? defaultTopic! : TOPICS[0]);
  const card = useRef<HTMLDivElement>(null);

  const onMove = (e: React.PointerEvent) => {
    const el = card.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--gx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--gy", `${((e.clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div
      ref={card}
      onPointerMove={onMove}
      className="relative w-full rounded-[28px] border border-sand-50/12 bg-navy-900/60 p-6 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)] backdrop-blur-2xl sm:p-9"
      style={{ backgroundImage: "radial-gradient(520px circle at var(--gx,50%) var(--gy,0%), rgba(210,176,140,0.12), transparent 45%)" }}
    >
      {state.ok ? (
        <div className="py-10 text-center" role="status">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-yellow-600 text-sand-50">
            <Check size={28} />
          </span>
          <h3 className="mt-6 font-serif text-[2.8rem] leading-none text-sand-50">Asante, {state.name}.</h3>
          <p className="mx-auto mt-4 max-w-xs text-[14px] leading-relaxed text-sand-100/70">
            Your message is with our team. We reply within a few hours, usually much sooner.
          </p>
        </div>
      ) : (
        <form action={action} className="space-y-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.38em] text-yellow-300">What's it about?</p>
          <div className="flex flex-wrap gap-2 pb-2">
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopic(t)}
                aria-pressed={topic === t}
                className={`rounded-full border px-3.5 py-2 text-[13px] transition ${
                  topic === t ? "border-sand-50 bg-sand-50 text-navy-900" : "border-sand-50/15 text-sand-100/75 hover:border-sand-50/40 hover:text-sand-50"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <input type="hidden" name="topic" value={topic} />
          {/* left empty by people; bots tend to fill it */}
          <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

          <div className="grid gap-3.5 sm:grid-cols-2">
            <Field id="c-name" name="name" defaultValue={state.values?.name} label="Your name" autoComplete="name" required minLength={2} />
            <Field id="c-phone" name="phone" defaultValue={state.values?.phone} label="Phone (optional)" type="tel" inputMode="tel" autoComplete="tel" />
          </div>
          <Field id="c-email" name="email" defaultValue={state.values?.email} type="email" label="Email address" autoComplete="email" required />
          <Field id="c-message" name="message" defaultValue={state.values?.message} label="How can we help?" textarea required minLength={10} />

          {state.error && (
            <p role="alert" className="rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-200">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="group mt-2 flex w-full items-center justify-between rounded-full bg-yellow-600 py-3.5 pl-6 pr-2 text-[15px] font-semibold text-sand-50 shadow-[0_18px_40px_-14px_rgba(143,93,58,0.9)] transition hover:bg-yellow-500 disabled:opacity-60"
          >
            {pending ? "Sending…" : "Send message"}
            <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-950/90 transition-transform duration-500 group-hover:rotate-[-45deg]">
              {pending ? <Loader2 size={17} className="animate-spin" /> : <ArrowRight size={17} />}
            </span>
          </button>
        </form>
      )}
    </div>
  );
}
