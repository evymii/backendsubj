import { NextResponse, type NextRequest } from "next/server";

// The only admin page that works without logging in.
const PUBLIC_PATHS = ["/admin/login"];

/** Demo admin guard: only checks that the cookie set by /api/admin/session exists. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const loggedIn = request.cookies.get("admin_session")?.value === "1";
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  if (pathname === "/admin" || pathname === "/admin/") {
    return NextResponse.redirect(new URL(loggedIn ? "/admin/events" : "/admin/login", request.url));
  }

  if (!isPublic && !loggedIn) {
    const url = new URL("/admin/login", request.url);
    url.searchParams.set("next", pathname + request.nextUrl.search);
    return NextResponse.redirect(url);
  }

  // Already logged in → skip the login form.
  if (loggedIn && pathname === "/admin/login") {
    return NextResponse.redirect(new URL("/admin/events", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
