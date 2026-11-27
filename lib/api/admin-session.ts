import { ApiError } from "./client";

// Demo admin login. These call the Next.js route app/api/admin/session (same
// origin), not the Express API, so they don't use request().

export async function adminLogin(email: string, password: string) {
  const res = await fetch("/api/admin/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: "Нэвтэрч чадсангүй" }));
    throw new ApiError(res.status, body);
  }
}

export async function adminLogout() {
  await fetch("/api/admin/session", { method: "DELETE" });
}
