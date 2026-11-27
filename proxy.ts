import { NextResponse, type NextRequest } from "next/server";

// Admin pages that work without logging in (login + password reset demo flow).
const PUBLIC_PATHS = [
  "/admin/login",
  "/admin/forgot-password",
  "/admin/verify",
  "/admin/new-password",
  "/admin/success",
];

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
