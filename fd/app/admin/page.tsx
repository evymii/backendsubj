import { redirect } from "next/navigation";

// proxy.ts already redirects /admin; this is a fallback.
export default function AdminIndex() {
  redirect("/admin/events");
}
