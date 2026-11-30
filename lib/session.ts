import "server-only";
import { cookies } from "next/headers";
import { adminAuth, db } from "@/lib/firebase/admin";

export const SESSION_COOKIE = "__session"; // the only cookie Firebase Hosting forwards
export type Role = "user" | "admin";
export type Profile = { id: string; email: string; full_name: string | null; phone: string | null; role: Role };

// The signed-in user, verified against Firebase on every call.
export async function getUser(): Promise<{ uid: string; email: string } | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;
  try {
    const t = await adminAuth().verifySessionCookie(value, true);
    return { uid: t.uid, email: t.email ?? "" };
  } catch {
    return null;
  }
}

export async function getProfile(): Promise<Profile | null> {
  const u = await getUser();
  if (!u) return null;
  const snap = await db().collection("users").doc(u.uid).get();
  const d = snap.data() ?? {};
  return { id: u.uid, email: u.email, full_name: d.full_name ?? null, phone: d.phone ?? null, role: d.role === "admin" ? "admin" : "user" };
}

export async function requireAdmin(): Promise<Profile> {
  const p = await getProfile();
  if (!p || p.role !== "admin") throw new Error("Not authorised");
  return p;
}
