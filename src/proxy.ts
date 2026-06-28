import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_TOKEN_COOKIE } from "@/lib/auth/cookies";

// Next.js 16 renamed Middleware → Proxy (same functionality). This does an
// OPTIMISTIC auth check: it only reads the token cookie's presence to gate routes.
// Real validation happens at the backend; this just keeps unauthenticated users
// out of the dashboard shell and logged-in users off the auth pages.

const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/driver", "/booking", "/my-bookings", "/transactions", "/profile"];
const AUTH_PAGES = ["/login", "/register"];

function matches(pathname: string, routes: string[]): boolean {
  return routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasToken = Boolean(request.cookies.get(ACCESS_TOKEN_COOKIE)?.value);

  if (matches(pathname, PROTECTED_PREFIXES) && !hasToken) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (matches(pathname, AUTH_PAGES) && hasToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg$).*)"],
};
