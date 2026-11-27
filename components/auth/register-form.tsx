"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/components/auth/auth-card";
import { FormField } from "@/components/auth/form-field";
import { useSession } from "@/lib/session";

const schema = z
  .object({
    name: z.string().trim().min(2, "Нэрээ оруулна уу"),
    email: z.email("Зөв имэйл хаяг оруулна уу"),
    phone: z.string().regex(/^\d{8}$/, "8 оронтой утасны дугаар оруулна уу"),
    password: z.string().min(8, "Нууц үг хамгийн багадаа 8 тэмдэгт байна"),
    repeat: z.string(),
  })
  .refine((v) => v.password === v.repeat, {
    path: ["repeat"],
    message: "Нууц үг таарахгүй байна",
  });
type Values = z.infer<typeof schema>;

/** Register screen (design 297:6389) + name and phone that the session needs. */
export function RegisterForm() {
  const { register } = useSession();
  const router = useRouter();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", phone: "", password: "", repeat: "" },
  });
  const { errors, isSubmitting } = form.formState;

  function onSubmit(values: Values) {
    // Demo: the password is not stored anywhere (there is no auth API).
    register({ name: values.name.trim(), email: values.email.trim(), phone: values.phone });
    router.push("/verify");
  }

  return (
    <AuthCard title="Бүртгүүлэх">
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex w-full flex-col gap-6"
      >
        <FormField
          label="Нэр:"
          placeholder="Таны нэр"
          autoComplete="name"
          error={errors.name?.message}
          {...form.register("name")}
        />
        <FormField
          label="Имэйл хаяг:"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...form.register("email")}
        />
        <FormField
          label="Утасны дугаар:"
          type="tel"
          inputMode="numeric"
          placeholder="99000000"
          autoComplete="tel"
          error={errors.phone?.message}
          {...form.register("phone")}
        />
        <div className="flex flex-col gap-2">
          <FormField
            label="Нууц үг үүсгэх:"
            type="password"
            placeholder="Нууц үг"
            autoComplete="new-password"
            error={errors.password?.message}
            {...form.register("password")}
          />
          <FormField
            label="Нууц үг давтах"
            hideLabel
            type="password"
            placeholder="Нууц үг давтах"
            autoComplete="new-password"
            error={errors.repeat?.message}
            {...form.register("repeat")}
          />
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-brand text-brand-foreground hover:bg-brand/90 h-9 w-full rounded-md"
        >
          Бүртгүүлэх
        </Button>
      </form>

      <p className="text-muted-foreground text-center text-sm">
        Та бүртгэлтэй хаягтай бол{" "}
        <Link href="/login" className="hover:text-foreground underline">
          нэвтрэх
        </Link>{" "}
        хэсгээр орно уу.
      </p>
    </AuthCard>
  );
}
