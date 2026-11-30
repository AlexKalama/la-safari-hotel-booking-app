import { db } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/session";
import { RoleToggle } from "@/components/admin/editors";

export const dynamic = "force-dynamic";

export default async function AdminUsers() {
  const me = await requireAdmin();
  const snap = await db().collection("users").get();
  const users = snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as { email: string; full_name?: string; phone?: string; role?: string; created_at?: { toDate?: () => Date } }) }))
    .sort((a, b) => (a.role === "admin" ? -1 : 0) - (b.role === "admin" ? -1 : 0));
  return (
    <div>
      <h1 className="font-serif text-5xl text-navy-900">Guests & staff</h1>
      <div className="mt-8 overflow-hidden rounded-3xl bg-white ring-1 ring-navy-900/5">
        {users.map((u) => (
          <div key={u.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-900/5 px-6 py-4 last:border-0">
            <div>
              <p className="font-medium">
                {u.full_name || "—"} {u.role === "admin" && <span className="ml-2 rounded-full bg-yellow-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-yellow-900">Admin</span>}
              </p>
              <p className="text-sm text-navy-700/70">
                {u.email}
                {u.phone ? ` · ${u.phone}` : ""}
              </p>
            </div>
            <RoleToggle id={u.id} role={u.role === "admin" ? "admin" : "user"} self={u.id === me.id} />
          </div>
        ))}
      </div>
    </div>
  );
}
