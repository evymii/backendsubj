"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { Event, EventInput, Organizer, Venue } from "@/lib/types";
import { createEvent, updateEvent } from "@/lib/api/events";
import { ApiError, errorMessage } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { FormLabel } from "./form-label";

const nextYear = new Date().getFullYear() + 1;

/** Whole number typed into a text input, checked against the API limits. */
const intField = (min: number, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, "Бүхэл тоо оруулна уу")
    .refine((v) => Number(v) >= min && Number(v) <= max, `${min}–${max} хооронд байна`);

// Same limits as bd/src/utils/rules.js (the API checks them again).
const schema = z.object({
  title: z.string().trim().min(1, "Тоглолтын нэр оруулна уу").max(200),
  year: intField(1900, nextYear),
  durationMin: intField(1, 1440),
  description: z.string().trim().max(2000),
  isOpen: z.boolean(),
  venueId: z.string().min(1, "Байршил сонгоно уу"),
  organizerId: z.string(), // "none" = no organizer
});
type Values = z.infer<typeof schema>;
type FieldName = keyof Values;

const NONE = "none";

/** Event → form values (empty values for "create"). */
function toFormValues(event: Event | null): Values {
  return {
    title: event?.title ?? "",
    year: String(event?.year ?? new Date().getFullYear()),
    durationMin: String(event?.durationMin ?? 120),
    description: event?.description ?? "",
    isOpen: event?.isOpen ?? true,
    venueId: event ? String(event.venueId) : "",
    organizerId: event?.organizerId ? String(event.organizerId) : NONE,
  };
}

/** Form values → API body. */
function toInput(v: Values): EventInput {
  return {
    title: v.title,
    year: Number(v.year),
    durationMin: Number(v.durationMin),
    description: v.description || null,
    isOpen: v.isOpen,
    venueId: Number(v.venueId),
    organizerId: v.organizerId === NONE ? null : Number(v.organizerId),
  };
}

/** Only the fields that differ from the saved event (PATCH body). */
function changedFields(event: Event, input: EventInput) {
  const changes: Partial<EventInput> = {};
  for (const key of Object.keys(input) as (keyof EventInput)[]) {
    if (event[key] !== input[key]) Object.assign(changes, { [key]: input[key] });
  }
  return changes;
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = create a new event */
  event: Event | null;
  venues: Venue[];
  organizers: Organizer[];
  onSaved: () => void;
};

/** "Тоглолт нэмэх" / "Тоглолт засах" dialog (design 297:7812 / 297:7923). */
export function EventFormDialog({ open, onOpenChange, event, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] gap-4 overflow-y-auto rounded-md px-6 py-9 sm:max-w-[560px]">
        <DialogTitle className="text-2xl font-semibold tracking-[-0.6px]">
          {event ? "Тоглолт засах" : "Тоглолт нэмэх"}
        </DialogTitle>
        {/* Mounted only while open, so every opening starts from fresh values. */}
        <EventForm event={event} onDone={() => onOpenChange(false)} {...rest} />
      </DialogContent>
    </Dialog>
  );
}

function EventForm({
  event,
  venues,
  organizers,
  onSaved,
  onDone,
}: Omit<Props, "open" | "onOpenChange"> & { onDone: () => void }) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(event),
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    const input = toInput(values);
    try {
      if (event) {
        const changes = changedFields(event, input);
        if (Object.keys(changes).length === 0) return onDone(); // nothing changed
        await updateEvent(event.id, changes);
        toast.success("Тоглолт шинэчлэгдлээ");
      } else {
        await createEvent(input);
        toast.success("Тоглолт нэмэгдлээ");
      }
      onSaved();
      onDone();
    } catch (error) {
      toast.error(errorMessage(error));
      // Show the API error under the matching input.
      if (error instanceof ApiError && error.field && error.field in values) {
        form.setError(error.field as FieldName, { message: error.message });
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <Field data-invalid={!!errors.title} className="gap-2">
        <FormLabel htmlFor="title" required>
          Тоглолтын нэр
        </FormLabel>
        <Input id="title" className="h-10 rounded-md px-3" {...form.register("title")} />
        <FieldError errors={[errors.title]} />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field data-invalid={!!errors.year} className="gap-2">
          <FormLabel htmlFor="year" required>
            Он
          </FormLabel>
          <Input
            id="year"
            inputMode="numeric"
            className="h-10 rounded-md px-3"
            {...form.register("year")}
          />
          <FieldError errors={[errors.year]} />
        </Field>
        <Field data-invalid={!!errors.durationMin} className="gap-2">
          <FormLabel htmlFor="durationMin" required>
            Үргэлжлэх хугацаа (мин)
          </FormLabel>
          <Input
            id="durationMin"
            inputMode="numeric"
            className="h-10 rounded-md px-3"
            {...form.register("durationMin")}
          />
          <FieldError errors={[errors.durationMin]} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field data-invalid={!!errors.venueId} className="gap-2">
          <FormLabel required>Байршил</FormLabel>
          <Controller
            control={form.control}
            name="venueId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  className="w-full rounded-md data-[size=default]:h-10"
                  aria-label="Байршил"
                >
                  <SelectValue placeholder="Сонгох" />
                </SelectTrigger>
                <SelectContent>
                  {venues.map((v) => (
                    <SelectItem key={v.id} value={String(v.id)}>
                      {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.venueId]} />
        </Field>
        <Field data-invalid={!!errors.organizerId} className="gap-2">
          <FormLabel>Зохион байгуулагч</FormLabel>
          <Controller
            control={form.control}
            name="organizerId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  className="w-full rounded-md data-[size=default]:h-10"
                  aria-label="Зохион байгуулагч"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE}>Байхгүй</SelectItem>
                  {organizers.map((o) => (
                    <SelectItem key={o.id} value={String(o.id)}>
                      {o.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          <FieldError errors={[errors.organizerId]} />
        </Field>
      </div>

      <Field data-invalid={!!errors.description} className="gap-2">
        <FormLabel htmlFor="description">Тайлбар</FormLabel>
        <Textarea
          id="description"
          rows={4}
          className="rounded-md"
          {...form.register("description")}
        />
        <FieldError errors={[errors.description]} />
      </Field>

      <Controller
        control={form.control}
        name="isOpen"
        render={({ field }) => (
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={field.value} onCheckedChange={field.onChange} />
            Тасалбар зарагдаж байна (isOpen)
          </label>
        )}
      />

      <Button type="submit" className="mt-2 h-9 w-full rounded-md" disabled={isSubmitting}>
        {isSubmitting ? "Хадгалж байна…" : event ? "Шинэчлэх" : "Үүсгэх"}
      </Button>
    </form>
  );
}
