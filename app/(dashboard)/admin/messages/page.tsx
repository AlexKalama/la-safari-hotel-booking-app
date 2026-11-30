import { db } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/session";
import { setMessageStatus } from "./actions";

export const dynamic = "force-dynamic";

type Msg = { id: string; name: string; email: string; phone?: string; topic: string; message: string; status?: string; emailed?: boolean; created_at?: { toDate?: () => Date } };

const when = (m: Msg) =>
  m.created_at?.toDate?.().toLocaleString("en-KE", { timeZone: "Africa/Nairobi", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) ?? "";

export default async function AdminMessages() {
  await requireAdmin();
  const snap = await db().collection("messages").orderBy("created_at", "desc").limit(200).get();
  const msgs = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Msg, "id">) }));
  const open = msgs.filter((m) => m.status !== "done").length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-serif text-5xl text-navy-900">Messages</h1>
        <p className="text-sm text-navy-700/70">
          {open} to answer · {msgs.length} in total
        </p>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-navy-700/70">Everything sent from the contact page. Messages are saved here even when the email copy fails to send.</p>

      {msgs.length === 0 ? (
        <div className="mt-8 rounded-3xl bg-white p-12 text-center text-navy-700/70 ring-1 ring-navy-900/5">No messages yet.</div>
      ) : (
        <div className="mt-8 space-y-3">
          {msgs.map((m) => {
            const done = m.status === "done";
            return (
              <article key={m.id} className={`rounded-3xl bg-white p-6 ring-1 ring-navy-900/5 ${done ? "opacity-60" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="flex flex-wrap items-center gap-2 font-medium text-navy-900">
                      {m.name}
                      <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-yellow-900">{m.topic}</span>
                      {!done && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-800">New</span>}
                    </p>
                    <p className="mt-0.5 text-sm text-navy-700/70">
                      {m.email}
                      {m.phone ? ` · ${m.phone}` : ""} · {when(m)}
                      {m.emailed === false && " · email copy not sent"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(`Re: ${m.topic} · La Safari Hotel`)}`}
                      className="rounded-full bg-navy-900 px-4 py-2 text-sm font-semibold text-sand-50 hover:bg-navy-700"
                    >
                      Reply
                    </a>
                    <form action={setMessageStatus.bind(null, m.id, done ? "new" : "done")}>
                      <button className="rounded-full border border-navy-900/15 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-navy-900/5">
                        {done ? "Reopen" : "Mark answered"}
                      </button>
                    </form>
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed text-navy-800">{m.message}</p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
