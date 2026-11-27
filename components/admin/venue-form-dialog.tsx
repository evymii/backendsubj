"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { Venue } from "@/lib/types";
import { createVenue, updateVenue, type VenueInput } from "@/lib/api/venues";
import { ApiError, errorMessage } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { FormLabel } from "./form-label";

const schema = z.object({
  name: z.string().trim().min(1, "Нэр оруулна уу").max(100),
});
type Values = z.infer<typeof schema>;

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = create */
  venue: Venue | null;
  onSaved: () => void;
};

/** Create / edit a venue, in the same style as the event dialog. */
export function VenueFormDialog({ open, onOpenChange, venue, onSaved }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6 rounded-md p-6 sm:max-w-[480px]">
        <DialogTitle className="text-2xl font-semibold tracking-[-0.6px]">
          {venue ? "Байршил засах" : "Байршил нэмэх"}
        </DialogTitle>
        <VenueForm venue={venue} onSaved={onSaved} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function VenueForm({
  venue,
  onSaved,
  onDone,
}: {
  venue: Venue | null;
  onSaved: () => void;
  onDone: () => void;
}) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: venue?.name ?? "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    const input: VenueInput = { name: values.name };
    try {
      if (venue) {
        if (input.name === venue.name) return onDone(); // nothing changed
        await updateVenue(venue.id, input);
        toast.success("Байршил шинэчлэгдлээ");
      } else {
        await createVenue(input);
        toast.success("Байршил нэмэгдлээ");
      }
      onSaved();
      onDone();
    } catch (error) {
      toast.error(errorMessage(error));
      if (error instanceof ApiError && error.field === "name") {
        form.setError(error.field, { message: error.message });
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Field data-invalid={!!errors.name} className="gap-2">
        <FormLabel htmlFor="venue-name" required>
          Нэр
        </FormLabel>
        <Input
          id="venue-name"
          placeholder="Жишээ: UG Arena"
          className="h-10 rounded-md px-3"
          aria-invalid={!!errors.name}
          {...form.register("name")}
        />
        <FieldError errors={[errors.name]} />
      </Field>
      <Button type="submit" className="mt-2 h-9 w-full rounded-md" disabled={isSubmitting}>
        {isSubmitting ? "Хадгалж байна…" : venue ? "Шинэчлэх" : "Үүсгэх"}
      </Button>
    </form>
  );
}
