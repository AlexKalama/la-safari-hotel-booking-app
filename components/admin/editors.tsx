"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { deletePackage, deleteRoom, savePackage, saveRoom, setUserRole } from "@/app/(dashboard)/admin/actions";
import { formatKES } from "@/lib/booking";

const input = "w-full rounded-xl border border-navy-900/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-yellow-600";
const lbl = "mb-1 block text-[10px] font-semibold uppercase tracking-[0.25em] text-navy-700/60";
const LIBRARY = ["room-1", "room-2", "room-3", "room-4", "room-5", "room-6", "rooms", "login", "villa-pool", "pools", "spa", "hotel-lounge"].map((n) => `/images/${n}.jpg`);

type Room = { id: string; name: string; description: string | null; price: number; capacity: number; amenities: string[]; image_url: string | null };
type Pkg = { id: string; name: string; description: string | null; price_addon: number };

function useAct() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (fn: () => Promise<{ error: string } | { ok: true }>, msg: string, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if ("error" in r) return void toast.error(r.error);
      toast.success(msg);
      after?.();
      router.refresh();
    });
  return { pending, run };
}

export function RoomsEditor({ rooms }: { rooms: Room[] }) {
  const { pending, run } = useAct();
  const blank = { name: "", description: "", price: 15000, capacity: 2, amenities: "Wi-Fi, Air conditioning", image_url: "/images/room-1.jpg" };
  const [edit, setEdit] = useState<(typeof blank & { id?: string }) | null>(null);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-navy-700/70">{rooms.length} rooms on the site</p>
        <button onClick={() => setEdit({ ...blank })} className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-sand-50">
          <Plus size={15} /> Add room
        </button>
      </div>

      {edit && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => saveRoom(edit), edit.id ? "Room updated" : "Room added", () => setEdit(null));
          }}
          className="grid gap-4 rounded-3xl border border-navy-900/10 bg-white/70 p-6 md:grid-cols-2"
        >
          <label>
            <span className={lbl}>Name</span>
            <input className={input} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className={lbl}>Price per night (KES)</span>
              <input className={input} type="number" min={0} step={500} value={edit.price} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} required />
            </label>
            <label>
              <span className={lbl}>Sleeps</span>
              <input className={input} type="number" min={1} max={12} value={edit.capacity} onChange={(e) => setEdit({ ...edit, capacity: Number(e.target.value) })} required />
            </label>
          </div>
          <label className="md:col-span-2">
            <span className={lbl}>Description</span>
            <textarea className={input} rows={2} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
          </label>
          <label className="md:col-span-2">
            <span className={lbl}>Amenities (comma separated)</span>
            <input className={input} value={edit.amenities} onChange={(e) => setEdit({ ...edit, amenities: e.target.value })} />
          </label>
          <div className="md:col-span-2">
            <span className={lbl}>Photo: pick one, or paste an https:// image link</span>
            <div className="mt-1 grid grid-cols-6 gap-2 sm:grid-cols-12">
              {LIBRARY.map((src) => (
                <button type="button" key={src} onClick={() => setEdit({ ...edit, image_url: src })} className={`relative aspect-square overflow-hidden rounded-lg ring-2 ${edit.image_url === src ? "ring-yellow-600" : "ring-transparent"}`}>
                  <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
            <input className={`${input} mt-2`} value={edit.image_url} onChange={(e) => setEdit({ ...edit, image_url: e.target.value })} placeholder="/images/room-1.jpg or https://…" />
          </div>
          <div className="flex gap-2 md:col-span-2">
            <button disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-yellow-600 px-5 py-2.5 text-sm font-semibold text-sand-50 disabled:opacity-60">
              {pending && <Loader2 size={14} className="animate-spin" />} Save room
            </button>
            <button type="button" onClick={() => setEdit(null)} className="rounded-full px-5 py-2.5 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rooms.map((r) => (
          <div key={r.id} className="overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-navy-900/5">
            <div className="relative aspect-[16/10]">
              <Image src={r.image_url || "/images/room-placeholder.jpg"} alt={r.name} fill sizes="400px" className="object-cover" />
            </div>
            <div className="p-5">
              <p className="font-serif text-2xl">{r.name}</p>
              <p className="mt-1 text-sm text-navy-700/70">
                {formatKES(r.price)} / night · sleeps {r.capacity}
              </p>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setEdit({ id: r.id, name: r.name, description: r.description ?? "", price: r.price, capacity: r.capacity, amenities: r.amenities.join(", "), image_url: r.image_url ?? "" })} className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium">
                  <Pencil size={12} /> Edit
                </button>
                <button disabled={pending} onClick={() => confirm(`Delete ${r.name}?`) && run(() => deleteRoom(r.id), "Room deleted")} className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium text-red-700">
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PackagesEditor({ packages }: { packages: Pkg[] }) {
  const { pending, run } = useAct();
  const [edit, setEdit] = useState<{ id?: string; name: string; description: string; price_addon: number } | null>(null);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-navy-700/70">Packages are added per night to the room price.</p>
        <button onClick={() => setEdit({ name: "", description: "", price_addon: 0 })} className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-sand-50">
          <Plus size={15} /> Add package
        </button>
      </div>
      {edit && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => savePackage(edit), "Package saved", () => setEdit(null));
          }}
          className="grid gap-4 rounded-3xl border border-navy-900/10 bg-white/70 p-6 md:grid-cols-[1fr_1fr_180px_auto] md:items-end"
        >
          <label>
            <span className={lbl}>Name</span>
            <input className={input} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} required />
          </label>
          <label>
            <span className={lbl}>Description</span>
            <input className={input} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
          </label>
          <label>
            <span className={lbl}>Per night (KES)</span>
            <input className={input} type="number" min={0} step={100} value={edit.price_addon} onChange={(e) => setEdit({ ...edit, price_addon: Number(e.target.value) })} />
          </label>
          <button disabled={pending} className="rounded-full bg-yellow-600 px-5 py-2.5 text-sm font-semibold text-sand-50 disabled:opacity-60">
            Save
          </button>
        </form>
      )}
      <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-navy-900/5">
        {packages.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-900/5 px-6 py-4 last:border-0">
            <div>
              <p className="font-serif text-xl">{p.name}</p>
              <p className="text-sm text-navy-700/70">{p.description}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">{p.price_addon ? `+ ${formatKES(p.price_addon)} / night` : "Included"}</span>
              <button onClick={() => setEdit({ id: p.id, name: p.name, description: p.description ?? "", price_addon: p.price_addon })} className="rounded-full border px-3 py-1.5 text-xs">
                Edit
              </button>
              <button disabled={pending} onClick={() => confirm(`Delete ${p.name}?`) && run(() => deletePackage(p.id), "Package deleted")} className="rounded-full border px-3 py-1.5 text-xs text-red-700">
                Delete
              </button>
            </div>
          </div>
        ))}
        {!packages.length && <p className="p-6 text-sm text-navy-700/60">No packages yet.</p>}
      </div>
    </div>
  );
}

export function RoleToggle({ id, role, self }: { id: string; role: "user" | "admin"; self: boolean }) {
  const { pending, run } = useAct();
  const next = role === "admin" ? "user" : "admin";
  return (
    <button
      disabled={pending || self}
      title={self ? "You can't change your own role" : undefined}
      onClick={() => run(() => setUserRole(id, next), next === "admin" ? "Now an admin" : "Admin access removed")}
      className="rounded-full border px-3.5 py-1.5 text-xs font-medium disabled:opacity-40"
    >
      {role === "admin" ? "Remove admin" : "Make admin"}
    </button>
  );
}
