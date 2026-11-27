"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FormField } from "@/components/auth/form-field";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  name: z.string().trim().min(2, "Нэрээ оруулна уу").max(100, "Нэр хэт урт байна"),
  email: z.email("Зөв имэйл хаяг оруулна уу").max(200),
  phone: z.string().regex(/^\d{8}$/, "8 оронтой утасны дугаар оруулна уу"),
  note: z.string().max(500, "Тэмдэглэл 500 тэмдэгтээс ихгүй байна"),
});
export type BuyerValues = z.infer<typeof schema>;

/** Buyer info card (design 297:6765). The submit button lives in the summary card (form="buyer-form"). */
export function BuyerForm({
  defaultValues,
  onSubmit,
}: {
  defaultValues: BuyerValues;
  onSubmit: (values: BuyerValues) => void;
}) {
  const form = useForm<BuyerValues>({ resolver: zodResolver(schema), defaultValues });
  const { errors } = form.formState;

  return (
    <form
      id="buyer-form"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
      className="bg-surface flex flex-col gap-6 rounded-xl p-6 md:p-8"
    >
      <h2 className="text-xl leading-7 font-semibold">Захиалагчийн мэдээлэл</h2>
      <FormField
        label="Нэр:"
        placeholder="Таны нэр"
        autoComplete="name"
        error={errors.name?.message}
        {...form.register("name")}
      />
      <FormField
        label="Утасны дугаар:"
        type="tel"
        inputMode="numeric"
        placeholder="9900-0000"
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
      <Field data-invalid={!!errors.note} className="gap-1">
        <FieldLabel htmlFor="note" className="text-base leading-7 font-normal">
          Тэмдэглэл (заавал биш):
        </FieldLabel>
        <Textarea
          id="note"
          rows={3}
          placeholder="Нэмэлт хүсэлт"
          aria-invalid={!!errors.note}
          className="bg-background dark:bg-background rounded-md"
          {...form.register("note")}
        />
        <FieldError>{errors.note?.message}</FieldError>
      </Field>
    </form>
  );
}
