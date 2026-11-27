import { Suspense } from "react";
import { OtpForm } from "@/components/admin/auth/otp-form";

/** 4-digit code step (design 297:7354). */
export default function VerifyPage() {
  return (
    <Suspense>
      <OtpForm />
    </Suspense>
  );
}
