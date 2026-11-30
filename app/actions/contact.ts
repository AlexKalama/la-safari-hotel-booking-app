"use server";
import { after } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { db } from "@/lib/firebase/admin";
import { sendContactEmail } from "@/lib/mailer";
import { TOPICS, type ContactState } from "@/lib/contact";


const clip = (v: FormDataEntryValue | null, n: number) => String(v ?? "").trim().slice(0, n);

// Every message is saved to Firestore first, so nothing is lost if email is down;
// the email to the hotel goes out after the guest already has their answer.
export async function sendMessage(_: ContactState, f: FormData): Promise<ContactState> {
  // bots fill the hidden field, people never see it
  if (clip(f.get("company"), 100)) return { ok: true, name: "there" };

  const name = clip(f.get("name"), 80);
  const email = clip(f.get("email"), 120).toLowerCase();
  const phone = clip(f.get("phone"), 30);
  const topicRaw = clip(f.get("topic"), 40);
  const topic = (TOPICS as readonly string[]).includes(topicRaw) ? topicRaw : "Something else";
  const message = clip(f.get("message"), 4000);

  // React clears the form after each submit, so send the typed values back with any error
  const values = { name, email, phone, message };
  const fail = (error: string): ContactState => ({ ok: false, error, values });
  if (name.length < 2) return fail("Please tell us your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return fail("That email address doesn't look right.");
  if (phone && !/^[+\d][\d\s()-]{6,}$/.test(phone)) return fail("That phone number doesn't look right.");
  if (message.length < 10) return fail("Add a little more detail to your message (at least 10 characters).");

  try {
    const ref = await db().collection("messages").add({ name, email, phone, topic, message, status: "new", created_at: FieldValue.serverTimestamp() });
    after(async () => {
      const r = await sendContactEmail({ name, email, phone, topic, message });
      await ref.update({ emailed: r.sent }).catch(() => {});
    });
  } catch (e) {
    console.error("sendMessage", e);
    return fail("We couldn't send that just now. Please try again, or call us.");
  }
  return { ok: true, name: name.split(" ")[0] };
}
