import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Нууц үг сэргээх | Ticket Booking" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
