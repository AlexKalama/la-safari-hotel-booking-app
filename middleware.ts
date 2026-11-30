import { NextResponse, type NextRequest } from "next/server";

// Quick gate: private pages need a session cookie. Each page and action still verifies
// the cookie with Firebase on the server, so a fake cookie gets nowhere.
const PRIVATE = ["/reservations", "/admin"];

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const hasSession = Boolean(req.cookies.get("__session")?.value);
  if (!hasSession && PRIVATE.some((p) => path === p || path.startsWith(p + "/"))) {
    const to = req.nextUrl.clone();
    to.pathname = "/sign-in";
    to.search = `?next=${encodeURIComponent(path + req.nextUrl.search)}`;
    return NextResponse.redirect(to);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/reservations/:path*", "/admin/:path*"] };
