"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/components/auth/auth-card";
import { FormField } from "@/components/auth/form-field";

const schema = z.object({ email: z.email("Зөв имэйл хаяг оруулна уу") });
type Values = z.infer<typeof schema>;

/** Forgot password (design 297:6407): asks for the email, then the code screen. */
export function ForgotPasswordForm() {
  const router = useRouter();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "" } });
  const { errors } = form.formState;

  function onSubmit() {
    // Demo: no email is really sent, the code is always the demo code.
    router.push("/verify?mode=reset");
  }

  return (
    <AuthCard title="Нууц үг сэргээх">
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex w-full flex-col gap-6"
      >
        <FormField
          label="Имэйл хаяг:"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register("email")}
        />
        <Button
          type="submit"
          className="bg-brand text-brand-foreground hover:bg-brand/90 h-9 w-full rounded-md"
        >
          Илгээх
        </Button>
      </form>
    </AuthCard>
  );
}
