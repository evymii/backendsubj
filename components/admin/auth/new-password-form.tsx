"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const schema = z
  .object({
    password: z.string().min(8, "Нууц үг дор хаяж 8 тэмдэгт байна"),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Нууц үг таарахгүй байна",
    path: ["confirm"],
  });
type Values = z.infer<typeof schema>;

/** Demo: the admin password lives in .env, so nothing is saved here. */
export function NewPasswordForm() {
  const router = useRouter();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });
  const { errors } = form.formState;

  return (
    <div className="flex flex-col items-center gap-6">
      <h1 className="text-2xl font-semibold">Шинэ нууц үг</h1>
      <form
        onSubmit={form.handleSubmit(() => router.push("/admin/success"))}
        className="flex w-full flex-col gap-2"
        noValidate
      >
        <Field data-invalid={!!errors.password}>
          <Input
            type="password"
            placeholder="Нууц үг"
            autoComplete="new-password"
            className="h-9"
            aria-invalid={!!errors.password}
            {...form.register("password")}
          />
          <FieldError errors={[errors.password]} />
        </Field>
        <Field data-invalid={!!errors.confirm}>
          <Input
            type="password"
            placeholder="Нууц үг давтах"
            autoComplete="new-password"
            className="h-9"
            aria-invalid={!!errors.confirm}
            {...form.register("confirm")}
          />
          <FieldError errors={[errors.confirm]} />
        </Field>
        <Button type="submit" className="h-9 w-full">
          Үүсгэх
        </Button>
      </form>
    </div>
  );
}
