"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { DEMO_OTP } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const schema = z.object({ email: z.email("Зөв имэйл хаяг оруулна уу") });
type Values = z.infer<typeof schema>;

/** Demo: no email is really sent — the code is always DEMO_OTP. */
export function ForgotPasswordForm() {
  const router = useRouter();
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "" } });
  const error = form.formState.errors.email;

  function onSubmit(values: Values) {
    toast.success(`Демо: баталгаажуулах код ${DEMO_OTP}`);
    router.push(`/admin/verify?email=${encodeURIComponent(values.email)}`);
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <h1 className="text-2xl font-semibold">Нууц үг сэргээх</h1>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-2"
        noValidate
      >
        <Field data-invalid={!!error}>
          <Input
            type="email"
            placeholder="Имэйл хаяг"
            className="h-9"
            aria-invalid={!!error}
            {...form.register("email")}
          />
          <FieldError errors={[error]} />
        </Field>
        <Button type="submit" className="h-9 w-full">
          Үргэлжлүүлэх
        </Button>
      </form>
      <Link href="/admin/login" className="text-muted-foreground text-sm hover:underline">
        Нэвтрэх рүү буцах
      </Link>
    </div>
  );
}
