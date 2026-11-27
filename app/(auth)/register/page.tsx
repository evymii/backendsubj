import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Бүртгүүлэх | Ticket Booking" };

export default function RegisterPage() {
  return <RegisterForm />;
}
