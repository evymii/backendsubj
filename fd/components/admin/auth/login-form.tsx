"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { adminLogin } from "@/lib/api/admin-session";
import { errorMessage } from "@/lib/api/client";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const schema = z.object({
  email: z.email("Зөв имэйл хаяг оруулна уу"),
  password: z.string().min(1, "Нууц үгээ оруулна уу"),
});
type Values = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    try {
      await adminLogin(values.email, values.password);
      // Only follow ?next= when it points inside the admin.
      const next = params.get("next");
      router.replace(next?.startsWith("/admin") ? next : "/admin/events");
      router.refresh();
    } catch (error) {
      toast.error(errorMessage(error));
      form.setError("password", { message: errorMessage(error) });
    }
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <Logo href="/admin/login" />
      <h1 className="text-2xl font-semibold">Нэвтрэх</h1>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-2"
        noValidate
      >
        <Field data-invalid={!!errors.email}>
          <Input
            type="email"
            placeholder="Имэйл хаяг"
            autoComplete="email"
            className="h-9"
            aria-invalid={!!errors.email}
            {...form.register("email")}
          />
          <FieldError errors={[errors.email]} />
        </Field>
        <Field data-invalid={!!errors.password}>
          <Input
            type="password"
            placeholder="Нууц үг"
            autoComplete="current-password"
            className="h-9"
            aria-invalid={!!errors.password}
            {...form.register("password")}
          />
          <FieldError errors={[errors.password]} />
        </Field>
        <Button type="submit" className="h-9 w-full" disabled={isSubmitting}>
          {isSubmitting ? "Түр хүлээнэ үү…" : "Нэвтрэх"}
        </Button>
      </form>
      <Link href="/" className="text-muted-foreground text-sm hover:underline">
        Дэлгүүр рүү буцах
      </Link>
    </div>
  );
}
