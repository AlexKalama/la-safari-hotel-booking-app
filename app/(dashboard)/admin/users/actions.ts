// @ts-nocheck
"use server";

import { auth } from "@clerk/nextjs/server";
import { updateUserRole } from "@/lib/users";

// Runs on the server so the service-role key stays off the browser.
// Same access rule as the dashboard layout: the user must be signed in.
export async function updateUserRoleAction(id, role) {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Not signed in");
  }
  return updateUserRole(id, role);
}
