import { NextResponse } from "next/server";

/** Name of the demo admin cookie (also read by proxy.ts). */
const COOKIE = "admin_session";
const EIGHT_HOURS = 60 * 60 * 8;

/** POST {email, password} → sets the admin cookie when they match the .env values. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (email !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ message: "Имэйл эсвэл нууц үг буруу" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: EIGHT_HOURS,
  });
  return response;
}

/** DELETE → logs out by clearing the cookie. */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE);
  return response;
}
