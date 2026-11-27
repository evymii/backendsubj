"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/auth/form-field";

const schema = z
  .object({
    current: z.string().min(1, "Хуучин нууц үгээ оруулна уу"),
    password: z.string().min(8, "Нууц үг хамгийн багадаа 8 тэмдэгт байна"),
    repeat: z.string(),
  })
  .refine((v) => v.password === v.repeat, {
    path: ["repeat"],
    message: "Нууц үг таарахгүй байна",
  })
  .refine((v) => v.password !== v.current, {
    path: ["password"],
    message: "Шинэ нууц үг хуучнаасаа өөр байх ёстой",
  });
type Values = z.infer<typeof schema>;

/** Change password (design 297:7069). Demo only: there are no real accounts. */
export default function PasswordPage() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { current: "", password: "", repeat: "" },
  });
  const { errors } = form.formState;

  function onSubmit() {
    form.reset();
    toast.success("Нууц үг амжилттай солигдлоо");
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl leading-8 font-semibold tracking-[-0.6px]">Нууц үг сэргээх</h1>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="bg-surface flex flex-col gap-6 rounded-lg p-6 md:p-8"
      >
        <FormField
          label="Хуучин нууц үг:"
          type="password"
          autoComplete="current-password"
          error={errors.current?.message}
          {...form.register("current")}
        />
        <FormField
          label="Шинэ нууц үг:"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...form.register("password")}
        />
        <FormField
          label="Шинэ нууц үг давтах:"
          type="password"
          autoComplete="new-password"
          error={errors.repeat?.message}
          {...form.register("repeat")}
        />
        <div className="flex flex-col-reverse items-end gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-xs">
            Демо: бодит бүртгэл байхгүй тул нууц үг хаана ч хадгалагдахгүй.
          </p>
          <Button
            type="submit"
            className="bg-brand text-brand-foreground hover:bg-brand/90 h-9 rounded-md px-4"
          >
            Хадгалах
          </Button>
        </div>
      </form>
    </section>
  );
}
