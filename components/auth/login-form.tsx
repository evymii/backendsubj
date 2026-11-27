"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AuthCard } from "@/components/auth/auth-card";
import { FormField } from "@/components/auth/form-field";
import { useSession } from "@/lib/session";
import { DEMO_EMAIL } from "@/lib/constants";

const schema = z.object({
  email: z.email("Зөв имэйл хаяг оруулна уу"),
  password: z.string().min(1, "Нууц үгээ оруулна уу"),
});
type Values = z.infer<typeof schema>;

/** Only allow redirects inside this site ("/account", not "//evil.com"). */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

/** Login screen (design 297:6447). Demo: any password is accepted. */
export function LoginForm() {
  const { login } = useSession();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting } = form.formState;

  function onSubmit(values: Values) {
    const user = login(values.email);
    if (!user) {
      form.setError("email", { message: "Ийм имэйлтэй бүртгэл олдсонгүй" });
      return;
    }
    toast.success(`Тавтай морил, ${user.name}!`);
    router.push(next);
  }

  return (
    <AuthCard title="Нэвтрэх">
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
        <FormField
          label="Нууц үг:"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...form.register("password")}
        />
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-brand text-brand-foreground hover:bg-brand/90 h-9 w-full rounded-md"
        >
          Нэвтрэх
        </Button>
      </form>

      <div className="text-muted-foreground flex w-full flex-col gap-2 text-center text-sm">
        <p>
          Та бүртгэлтэй хаяггүй бол{" "}
          <Link href="/register" className="hover:text-foreground underline">
            бүртгүүлэх
          </Link>{" "}
          хэсгээр орно уу.
        </p>
        <Link href="/forgot-password" className="hover:text-foreground underline">
          Нууц үгээ мартсан уу?
        </Link>
        <button
          type="button"
          className="hover:text-foreground text-xs"
          onClick={() => form.setValue("email", DEMO_EMAIL)}
        >
          Демо бүртгэл: <span className="text-foreground">{DEMO_EMAIL}</span> (дурын нууц үг)
        </button>
        {/* Admin accounts don't work here — they have a separate login page. */}
        <Link href="/admin/login" className="hover:text-foreground text-xs underline">
          Админ нэвтрэх
        </Link>
      </div>
    </AuthCard>
  );
}
