import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Нэвтрэх | Ticket Booking" };

export default function LoginPage() {
  return (
    // LoginForm reads ?next= with useSearchParams, which needs a Suspense boundary.
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
