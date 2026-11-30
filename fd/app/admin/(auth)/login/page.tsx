import { Suspense } from "react";
import { LoginForm } from "@/components/admin/auth/login-form";

/** Admin login (design 297:7388). */
export default function AdminLoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
