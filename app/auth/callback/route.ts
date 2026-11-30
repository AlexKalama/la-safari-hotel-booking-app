import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

// Lands here from the links in Supabase emails (confirm account, reset password).
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const nextRaw = url.searchParams.get("next") || "/rooms";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/rooms";
  if (code) {
    const supabase = await createSupabaseServer();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL(`/sign-in?error=${encodeURIComponent("That link has expired. Please try again.")}`, url.origin));
}
