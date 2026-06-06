import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Route protection (Next 16 "proxy" convention, formerly middleware).
// Cookie name must match lib/auth SESSION_COOKIE (hardcoded here because this
// runs on the edge runtime and can't import the node-crypto auth lib).
const SESSION_COOKIE = "wc_session";
const PUBLIC = ["/login"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }
  // presence check only; full HMAC verification happens server-side on data access
  if (!req.cookies.get(SESSION_COOKIE)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|icons|manifest.webmanifest|sw.js|favicon.ico).*)",
  ],
};
