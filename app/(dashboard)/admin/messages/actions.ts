"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/session";

export async function setMessageStatus(id: string, status: "new" | "done") {
  await requireAdmin();
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) return;
  await db().collection("messages").doc(id).update({ status });
  revalidatePath("/admin/messages");
}
