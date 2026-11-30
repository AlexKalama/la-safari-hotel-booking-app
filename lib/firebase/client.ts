"use client";
import { getApps, initializeApp } from "firebase/app";
import { getAuth, inMemoryPersistence, setPersistence } from "firebase/auth";

// Browser-side Firebase is used only to sign in. The server keeps the real session
// in an http-only cookie, so the browser holds no long-lived token.
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function firebaseAuth() {
  const app = getApps()[0] ?? initializeApp(config);
  const auth = getAuth(app);
  setPersistence(auth, inMemoryPersistence).catch(() => {});
  return auth;
}

// Swap a fresh Firebase sign-in for the server session cookie.
export async function startSession(idToken: string, extra?: { full_name?: string; phone?: string }) {
  const r = await fetch("/api/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken, ...extra }) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({})))?.error || "Couldn't start your session. Please try again.");
  window.dispatchEvent(new Event("ls-auth"));
}

export async function endSession() {
  await fetch("/api/session", { method: "DELETE" });
  await firebaseAuth().signOut().catch(() => {});
  window.dispatchEvent(new Event("ls-auth"));
}
