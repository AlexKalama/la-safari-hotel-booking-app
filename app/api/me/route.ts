import { NextResponse } from "next/server";
import { getProfile } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const me = await getProfile();
  return NextResponse.json({ user: me }, { headers: { "Cache-Control": "no-store" } });
}
