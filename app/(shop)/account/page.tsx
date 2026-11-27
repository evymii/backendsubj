"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/auth/form-field";
import { useSession } from "@/lib/session";

const schema = z.object({
  name: z.string().trim().min(2, "Нэрээ оруулна уу"),
  phone: z.string().regex(/^\d{8}$/, "8 оронтой утасны дугаар оруулна уу"),
  email: z.email("Зөв имэйл хаяг оруулна уу"),
});
type Values = z.infer<typeof schema>;

/** User profile (design 297:6870). Saved only in the local demo session. */
export default function ProfilePage() {
  const { user, updateProfile } = useSession();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    // The layout renders this page only when `user` exists.
    defaultValues: { name: user?.name ?? "", phone: user?.phone ?? "", email: user?.email ?? "" },
  });
  const { errors, isDirty } = form.formState;

  function onSubmit(values: Values) {
    updateProfile({ ...values, name: values.name.trim() });
    form.reset(values);
    toast.success("Мэдээлэл хадгалагдлаа");
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl leading-8 font-semibold tracking-[-0.6px]">Захиалагчийн мэдээлэл</h1>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="bg-surface flex flex-col gap-6 rounded-lg p-6 md:p-8"
      >
        <FormField
          label="Нэр:"
          autoComplete="name"
          error={errors.name?.message}
          {...form.register("name")}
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
          disabled={!isDirty}
          className="bg-brand text-brand-foreground hover:bg-brand/90 h-9 self-end rounded-md px-4"
        >
          Хадгалах
        </Button>
      </form>
    </section>
  );
}
