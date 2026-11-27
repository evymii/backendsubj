"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { Organizer } from "@/lib/types";
import { createOrganizer, updateOrganizer, type OrganizerInput } from "@/lib/api/organizers";
import { ApiError, errorMessage } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormLabel } from "./form-label";

const thisYear = new Date().getFullYear();

const schema = z.object({
  name: z.string().trim().min(1, "Нэр оруулна уу").max(100),
  // Empty = unknown (null)
  foundedYear: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (/^\d{4}$/.test(v) && Number(v) >= 1900 && Number(v) <= thisYear),
      `1900–${thisYear} хооронд он оруулна уу`,
    ),
});
type Values = z.infer<typeof schema>;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = create */
  organizer: Organizer | null;
  onSaved: () => void;
};

/** Create / edit an organizer (artist). */
export function OrganizerFormDialog({ open, onOpenChange, organizer, onSaved }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6 rounded-md p-6 sm:max-w-[480px]">
        <DialogTitle className="text-2xl font-semibold tracking-[-0.6px]">
          {organizer ? "Уран бүтээлч засах" : "Уран бүтээлч нэмэх"}
        </DialogTitle>
        <OrganizerForm organizer={organizer} onSaved={onSaved} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function OrganizerForm({
  organizer,
  onSaved,
  onDone,
}: {
  organizer: Organizer | null;
  onSaved: () => void;
  onDone: () => void;
}) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: organizer?.name ?? "",
      foundedYear: organizer?.foundedYear ? String(organizer.foundedYear) : "",
    },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    const input: OrganizerInput = {
      name: values.name,
      foundedYear: values.foundedYear ? Number(values.foundedYear) : null,
    };
    try {
      if (organizer) {
        // PATCH only the changed fields.
        const changes: Partial<OrganizerInput> = {};
        if (input.name !== organizer.name) changes.name = input.name;
        if (input.foundedYear !== organizer.foundedYear) changes.foundedYear = input.foundedYear;
        if (Object.keys(changes).length === 0) return onDone();
        await updateOrganizer(organizer.id, changes);
        toast.success("Уран бүтээлч шинэчлэгдлээ");
      } else {
        await createOrganizer(input);
        toast.success("Уран бүтээлч нэмэгдлээ");
      }
      onSaved();
      onDone();
    } catch (error) {
      toast.error(errorMessage(error));
      if (error instanceof ApiError && (error.field === "name" || error.field === "foundedYear")) {
        form.setError(error.field, { message: error.message });
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Field data-invalid={!!errors.name} className="gap-2">
        <FormLabel htmlFor="organizer-name" required>
          Нэр
        </FormLabel>
        <Input
          id="organizer-name"
          placeholder="Жишээ: Хурд"
          className="h-10 rounded-md px-3"
          aria-invalid={!!errors.name}
          {...form.register("name")}
        />
        <FieldError errors={[errors.name]} />
      </Field>
      <Field data-invalid={!!errors.foundedYear} className="gap-2">
        <FormLabel htmlFor="organizer-year">Үүсгэн байгуулагдсан он</FormLabel>
        <Input
          id="organizer-year"
          placeholder="Жишээ: 1989 (хоосон байж болно)"
          inputMode="numeric"
          className="h-10 rounded-md px-3"
          aria-invalid={!!errors.foundedYear}
          {...form.register("foundedYear")}
        />
        <FieldError errors={[errors.foundedYear]} />
      </Field>
      <Button type="submit" className="mt-2 h-9 w-full rounded-md" disabled={isSubmitting}>
        {isSubmitting ? "Хадгалж байна…" : organizer ? "Шинэчлэх" : "Үүсгэх"}
      </Button>
    </form>
  );
}
