import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, db } from "@/lib/firebase/admin";
import { SESSION_COOKIE } from "@/lib/session";

const DAYS = 7;

// Sign in: trade a fresh Firebase ID token for an http-only session cookie,
// and make sure the guest has a profile.
export async function POST(req: Request) {
  try {
    const { idToken, full_name, phone } = await req.json();
    if (typeof idToken !== "string") return NextResponse.json({ error: "Missing token" }, { status: 400 });
    const decoded = await adminAuth().verifyIdToken(idToken, true);
    if (Date.now() / 1000 - decoded.auth_time > 5 * 60) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });

    const ref = db().collection("users").doc(decoded.uid);
    const snap = await ref.get();
    const clean = (s: unknown, n: number) => (typeof s === "string" && s.trim() ? s.trim().slice(0, n) : null);
    if (!snap.exists) {
      await ref.set({ email: decoded.email ?? "", full_name: clean(full_name, 120), phone: clean(phone, 30), role: "user", created_at: FieldValue.serverTimestamp() });
    } else if (clean(full_name, 120) || clean(phone, 30)) {
      await ref.set({ ...(clean(full_name, 120) ? { full_name: clean(full_name, 120) } : {}), ...(clean(phone, 30) ? { phone: clean(phone, 30) } : {}) }, { merge: true });
    }

    const cookie = await adminAuth().createSessionCookie(idToken, { expiresIn: DAYS * 86_400_000 });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, cookie, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DAYS * 86_400 });
    return res;
  } catch (e) {
    console.error("session", e);
    return NextResponse.json({ error: "Couldn't sign you in. Please try again." }, { status: 401 });
  }
}

// Sign out everywhere: revoke refresh tokens and clear the cookie.
export async function DELETE(req: Request) {
  const value = req.headers.get("cookie")?.match(new RegExp(`${SESSION_COOKIE}=([^;]+)`))?.[1];
  if (value) {
    try {
      const t = await adminAuth().verifySessionCookie(value);
      await adminAuth().revokeRefreshTokens(t.sub);
    } catch {}
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
