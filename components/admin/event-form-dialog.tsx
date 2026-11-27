"use client";

import { useState } from "react";
import Image from "next/image";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CalendarDays, ImagePlus, Plus, X } from "lucide-react";
import type { Event, EventInput, Organizer, Venue } from "@/lib/types";
import { createEvent, updateEvent } from "@/lib/api/events";
import { createOrganizer } from "@/lib/api/organizers";
import { ApiError, errorMessage } from "@/lib/api/client";
import { combineDateTime, formatDate } from "@/lib/format";
import { TIER_LABEL } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { FormLabel } from "./form-label";

/** Whole number typed into a text input, checked against the API limits. */
const intField = (min: number, max: number) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, "Бүхэл тоо оруулна уу")
    .refine((v) => Number(v) >= min && Number(v) <= max, `${min}–${max} хооронд байна`);

const schema = z.object({
  title: z.string().trim().min(1, "Тоглолтын нэр оруулна уу").max(200),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (v) => v === "" || /^(https?:\/\/|\/)/.test(v),
      "http://, https:// эсвэл / -ээр эхэлнэ",
    ),
  description: z.string().trim().max(2000),
  organizerId: z.string(), // "none" = no organizer
  specialGuests: z.string().trim().max(500),
  date: z.date({ error: "Өдөр сонгоно уу" }),
  hour: z.string().min(1, "Цаг сонгоно уу"),
  minute: z.string().min(1, "Минут сонгоно уу"),
  venueId: z.string().min(1, "Байршил сонгоно уу"),
  durationMin: intField(1, 1440),
  discountPercent: intField(0, 90),
  isOpen: z.boolean(),
  vipCapacity: intField(0, 100000),
  vipPrice: intField(0, 100000000),
  regularCapacity: intField(0, 100000),
  regularPrice: intField(0, 100000000),
  standingCapacity: intField(0, 100000),
  standingPrice: intField(0, 100000000),
});
type FormInput = z.input<typeof schema>;
type FormOutput = z.output<typeof schema>;

const NONE = "none";
const pad = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, h) => pad(h));
const MINUTES = Array.from({ length: 12 }, (_, i) => pad(i * 5));

/** Event → form values (or empty values for "create"). */
function toFormValues(event: Event | null): Partial<FormInput> {
  if (!event) {
    return {
      title: "",
      imageUrl: "",
      description: "",
      organizerId: NONE,
      specialGuests: "",
      date: undefined,
      hour: "19",
      minute: "00",
      venueId: "",
      durationMin: "120",
      discountPercent: "0",
      isOpen: true,
      vipCapacity: "",
      vipPrice: "",
      regularCapacity: "",
      regularPrice: "",
      standingCapacity: "",
      standingPrice: "",
    };
  }
  const starts = event.startsAt ? new Date(event.startsAt) : undefined;
  return {
    title: event.title,
    imageUrl: event.imageUrl ?? "",
    description: event.description ?? "",
    organizerId: event.organizerId ? String(event.organizerId) : NONE,
    specialGuests: event.specialGuests ?? "",
    date: starts,
    hour: starts ? pad(starts.getHours()) : "",
    minute: starts ? pad(starts.getMinutes()) : "",
    venueId: String(event.venueId),
    durationMin: String(event.durationMin),
    discountPercent: String(event.discountPercent),
    isOpen: event.isOpen,
    vipCapacity: String(event.vipCapacity),
    vipPrice: String(event.vipPrice),
    regularCapacity: String(event.regularCapacity),
    regularPrice: String(event.regularPrice),
    standingCapacity: String(event.standingCapacity),
    standingPrice: String(event.standingPrice),
  };
}

/** Validated form values → API body. `year` always follows the chosen date. */
function toInput(v: FormOutput): Omit<EventInput, "isFeatured"> {
  return {
    title: v.title,
    year: v.date.getFullYear(),
    durationMin: Number(v.durationMin),
    description: v.description || null,
    isOpen: v.isOpen,
    startsAt: combineDateTime(v.date, Number(v.hour), Number(v.minute)),
    imageUrl: v.imageUrl || null,
    specialGuests: v.specialGuests || null,
    discountPercent: Number(v.discountPercent),
    vipPrice: Number(v.vipPrice),
    vipCapacity: Number(v.vipCapacity),
    regularPrice: Number(v.regularPrice),
    regularCapacity: Number(v.regularCapacity),
    standingPrice: Number(v.standingPrice),
    standingCapacity: Number(v.standingCapacity),
    venueId: Number(v.venueId),
    organizerId: v.organizerId === NONE ? null : Number(v.organizerId),
  };
}

/** Only the fields that differ from the saved event (PATCH body). */
function changedFields(event: Event, input: Omit<EventInput, "isFeatured">) {
  const changes: Partial<EventInput> = {};
  for (const key of Object.keys(input) as (keyof typeof input)[]) {
    const before = event[key];
    const after = input[key];
    const same =
      key === "startsAt" && before && after
        ? new Date(before as string).getTime() === new Date(after as string).getTime()
        : before === after;
    if (!same) Object.assign(changes, { [key]: after });
  }
  return changes;
}

// API error field → form input that shows it.
const FIELD_FROM_API: Record<string, keyof FormInput> = { startsAt: "date", year: "date" };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null = create a new event */
  event: Event | null;
  venues: Venue[];
  organizers: Organizer[];
  onOrganizerCreated: () => void;
  onSaved: () => void;
};

/** "Тасалбар нэмэх" (297:7812) / "Тасалбар засах" (297:7923) dialog. */
export function EventFormDialog({ open, onOpenChange, event, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] gap-4 overflow-y-auto rounded-md px-6 py-9 sm:max-w-[644px]">
        <DialogTitle className="text-2xl leading-[18px] font-semibold tracking-[-0.6px]">
          {event ? "Тасалбар засах" : "Тасалбар нэмэх"}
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
  onOrganizerCreated,
  onSaved,
  onDone,
}: Omit<Props, "open" | "onOpenChange"> & { onDone: () => void }) {
  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(event),
  });
  const { errors, isSubmitting } = form.formState;
  const [showGuests, setShowGuests] = useState(!!event?.specialGuests);
  const [dateOpen, setDateOpen] = useState(false);
  // Organizers created from this dialog (shown before the parent list reloads).
  const [created, setCreated] = useState<Organizer[]>([]);
  const [newOrgOpen, setNewOrgOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState("");
  const [savingOrg, setSavingOrg] = useState(false);

  const organizerOptions = [
    ...organizers,
    ...created.filter((c) => !organizers.some((o) => o.id === c.id)),
  ];
  const imageUrl = useWatch({ control: form.control, name: "imageUrl" })?.trim() ?? "";
  const minute = useWatch({ control: form.control, name: "minute" });
  const minutes = minute && !MINUTES.includes(minute) ? [...MINUTES, minute].sort() : MINUTES;

  async function addOrganizer() {
    const name = newOrgName.trim();
    if (!name) return;
    setSavingOrg(true);
    try {
      const organizer = await createOrganizer({ name, foundedYear: null });
      setCreated((list) => [...list, organizer]);
      form.setValue("organizerId", String(organizer.id), { shouldDirty: true });
      onOrganizerCreated();
      setNewOrgName("");
      setNewOrgOpen(false);
      toast.success(`“${organizer.name}” уран бүтээлч нэмэгдлээ`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSavingOrg(false);
    }
  }

  async function onSubmit(values: FormOutput) {
    const input = toInput(values);
    try {
      if (event) {
        const changes = changedFields(event, input);
        if (Object.keys(changes).length === 0) {
          toast.info("Өөрчлөлт хийгээгүй байна");
          return;
        }
        await updateEvent(event.id, changes);
        toast.success("Тоглолт шинэчлэгдлээ");
      } else {
        await createEvent({ ...input, isFeatured: false });
        toast.success("Тоглолт нэмэгдлээ");
      }
      onSaved();
      onDone();
    } catch (error) {
      toast.error(errorMessage(error));
      if (error instanceof ApiError && error.field) {
        const field = FIELD_FROM_API[error.field] ?? error.field;
        if (field in schema.shape) {
          form.setError(field as keyof FormInput, { message: error.message });
        }
      }
    }
  }

  /** Text input + label + error, used for most fields. */
  function textField({
    name,
    label,
    placeholder,
    required,
    inputMode,
  }: {
    name: keyof FormInput;
    label?: string;
    placeholder: string;
    required?: boolean;
    inputMode?: "numeric";
  }) {
    const error = errors[name];
    return (
      <Field data-invalid={!!error} className="gap-2">
        {label && (
          <FormLabel htmlFor={name} required={required}>
            {label}
          </FormLabel>
        )}
        <Input
          id={name}
          placeholder={placeholder}
          inputMode={inputMode}
          aria-invalid={!!error}
          className="h-10 rounded-md px-3"
          {...form.register(name)}
        />
        <FieldError errors={[error]} />
      </Field>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-8" noValidate>
      <div className="flex flex-col gap-4">
        {textField({
          name: "title",
          label: "Тоглолтын нэр",
          placeholder: "Нэр оруулах",
          required: true,
        })}

        {/* Image: preview inside the dropzone look + URL input */}
        <Field data-invalid={!!errors.imageUrl} className="gap-2">
          <div
            className={cn(
              "relative flex h-40 items-center justify-center overflow-hidden rounded-md",
              !imageUrl && "bg-secondary border border-dashed",
            )}
          >
            {imageUrl && /^(https?:\/\/|\/)/.test(imageUrl) ? (
              <Image src={imageUrl} alt="" fill unoptimized className="object-cover" />
            ) : (
              <div className="text-muted-foreground flex flex-col items-center gap-2 text-sm">
                <ImagePlus className="size-5" />
                Зураг оруулах (доор холбоос оруулна уу)
              </div>
            )}
          </div>
          <Input
            placeholder="Зургийн холбоос (https://… эсвэл /images/…)"
            aria-label="Зургийн холбоос"
            aria-invalid={!!errors.imageUrl}
            className="h-10 rounded-md px-3"
            {...form.register("imageUrl")}
          />
          <FieldError errors={[errors.imageUrl]} />
        </Field>

        <Field data-invalid={!!errors.description} className="gap-2">
          <FormLabel htmlFor="description">Хөтөлбөрийн тухай</FormLabel>
          <Textarea
            id="description"
            placeholder="Дэлгэрэнгүй мэдээлэл"
            className="min-h-20 rounded-md px-3"
            aria-invalid={!!errors.description}
            {...form.register("description")}
          />
          <FieldError errors={[errors.description]} />
        </Field>

        <Field data-invalid={!!errors.organizerId} className="gap-2">
          <FormLabel>Үндсэн артистын нэр</FormLabel>
          <div className="flex gap-2">
            <Controller
              control={form.control}
              name="organizerId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    className="flex-1 rounded-md px-3 data-[size=default]:h-10"
                    aria-label="Үндсэн артист"
                  >
                    <SelectValue placeholder="Артистын нэр" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>Уран бүтээлчгүй</SelectItem>
                    {organizerOptions.map((o) => (
                      <SelectItem key={o.id} value={String(o.id)}>
                        {o.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <Button
              type="button"
              variant="outline"
              className="h-10 rounded-md px-4"
              onClick={() => setNewOrgOpen((v) => !v)}
            >
              <Plus /> шинэ
            </Button>
          </div>
          {newOrgOpen && (
            <div className="flex gap-2">
              <Input
                autoFocus
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addOrganizer();
                  }
                }}
                placeholder="Шинэ уран бүтээлчийн нэр"
                className="h-10 rounded-md px-3"
              />
              <Button
                type="button"
                className="h-10 rounded-md px-4"
                disabled={savingOrg || !newOrgName.trim()}
                onClick={addOrganizer}
              >
                Нэмэх
              </Button>
            </div>
          )}
          <FieldError errors={[errors.organizerId]} />

          {showGuests ? (
            <div className="flex gap-2">
              <div className="flex-1">
                {textField({
                  name: "specialGuests",
                  placeholder: "Бусад артистууд (таслалаар тусгаарлана)",
                })}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                className="size-10"
                aria-label="Бусад артист хасах"
                onClick={() => {
                  form.setValue("specialGuests", "", { shouldDirty: true });
                  setShowGuests(false);
                }}
              >
                <X />
              </Button>
            </div>
          ) : (
            <div>
              <Button
                type="button"
                variant="outline"
                className="h-10 w-fit gap-2 rounded-md px-4"
                onClick={() => setShowGuests(true)}
              >
                Бусад артист нэмэх <Plus />
              </Button>
            </div>
          )}
        </Field>
      </div>

      {/* Date + time */}
      <div className="flex gap-4">
        <Field data-invalid={!!errors.date} className="flex-1 gap-2">
          <FormLabel required>Тоглолтын өдөр сонгох</FormLabel>
          <Controller
            control={form.control}
            name="date"
            render={({ field }) => (
              <Popover open={dateOpen} onOpenChange={setDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    aria-invalid={!!errors.date}
                    className="h-9 w-full justify-start gap-2 rounded-md px-3"
                  >
                    <CalendarDays />
                    {field.value ? formatDate(field.value.toISOString()) : "өдөр сонгох"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    defaultMonth={field.value}
                    onSelect={(d) => {
                      field.onChange(d);
                      setDateOpen(false);
                    }}
                  />
                </PopoverContent>
              </Popover>
            )}
          />
          <FieldError errors={[errors.date]} />
        </Field>

        <Field data-invalid={!!errors.hour || !!errors.minute} className="flex-1 gap-2">
          <FormLabel required>Тоглолтын цаг сонгох</FormLabel>
          <div className="flex gap-2">
            <Controller
              control={form.control}
              name="hour"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    className="flex-1 rounded-md px-3 data-[size=default]:h-9"
                    aria-label="Цаг"
                  >
                    <SelectValue placeholder="Цаг" />
                  </SelectTrigger>
                  <SelectContent>
                    {HOURS.map((h) => (
                      <SelectItem key={h} value={h}>
                        {h} цаг
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <Controller
              control={form.control}
              name="minute"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    className="flex-1 rounded-md px-3 data-[size=default]:h-9"
                    aria-label="Минут"
                  >
                    <SelectValue placeholder="Минут" />
                  </SelectTrigger>
                  <SelectContent>
                    {minutes.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m} мин
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <FieldError errors={[errors.hour ?? errors.minute]} />
        </Field>
      </div>

      {/* Added fields, same style: venue, duration, discount, on sale */}
      <div className="grid grid-cols-[1fr_140px_140px] gap-4">
        <Field data-invalid={!!errors.venueId} className="gap-2">
          <FormLabel required>Байршил</FormLabel>
          <Controller
            control={form.control}
            name="venueId"
            render={({ field }) => (
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  className="w-full rounded-md px-3 data-[size=default]:h-10"
                  aria-label="Байршил"
                  aria-invalid={!!errors.venueId}
                >
                  <SelectValue placeholder="Байршил сонгох" />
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
        {textField({
          name: "durationMin",
          label: "Хугацаа (мин)",
          placeholder: "120",
          required: true,
          inputMode: "numeric",
        })}
        {textField({
          name: "discountPercent",
          label: "Хямдрал (%)",
          placeholder: "0",
          inputMode: "numeric",
        })}
      </div>

      <Controller
        control={form.control}
        name="isOpen"
        render={({ field }) => (
          <label className="flex w-fit cursor-pointer items-center gap-3 text-sm font-medium">
            <Switch checked={field.value} onCheckedChange={field.onChange} />
            Зарагдаж буй (худалдаа нээлттэй)
          </label>
        )}
      />

      {(["vip", "regular", "standing"] as const).map((tier) => {
        const label =
          TIER_LABEL[tier === "vip" ? "VIP" : tier === "regular" ? "REGULAR" : "STANDING"];
        const capacity = `${tier}Capacity` as const;
        const price = `${tier}Price` as const;
        return (
          <div key={tier} className="flex flex-col gap-2">
            <FormLabel required>{label}</FormLabel>
            {textField({ name: capacity, placeholder: "Нийт тоо хэмжээ", inputMode: "numeric" })}
            {textField({ name: price, placeholder: "Нэгжийн үнэ (₮)", inputMode: "numeric" })}
          </div>
        );
      })}

      <Button type="submit" className="h-9 w-full rounded-md shadow-xs" disabled={isSubmitting}>
        {isSubmitting ? "Хадгалж байна…" : event ? "Шинэчлэх" : "Үүсгэх"}
      </Button>
    </form>
  );
}
