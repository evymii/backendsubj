"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CircleCheck } from "lucide-react";
import { createTicket } from "@/lib/api/tickets";
import { ApiError, errorMessage } from "@/lib/api/client";
import type { Ticket } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

// Same limits as bd/src/utils/rules.js (the API checks them again).
const schema = z.object({
  buyerName: z.string().trim().min(1, "Нэрээ оруулна уу").max(100, "Хамгийн ихдээ 100 тэмдэгт"),
  quantity: z.number().int().min(1, "1-5 хооронд").max(5, "1-5 хооронд"),
  note: z.string().trim().max(500, "Хамгийн ихдээ 500 тэмдэгт"),
});
type Values = z.infer<typeof schema>;

/** Short booking form → POST /events/:id/tickets. */
export function BookingForm({ eventId, isOpen }: { eventId: number; isOpen: boolean }) {
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { buyerName: "", quantity: 1, note: "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    try {
      const created = await createTicket(eventId, {
        buyerName: values.buyerName,
        quantity: values.quantity,
        note: values.note || null,
      });
      setTicket(created);
      toast.success("Тасалбар амжилттай захиалагдлаа");
      router.refresh(); // update the ticket count on the page
    } catch (error) {
      toast.error(errorMessage(error));
      // Show the API error under the input it is about (e.g. duplicate buyerName → 409)
      if (
        error instanceof ApiError &&
        (error.field === "buyerName" || error.field === "quantity")
      ) {
        form.setError(error.field, { message: error.message });
      }
    }
  }

  if (ticket) {
    return (
      <div className="bg-surface flex flex-col items-center gap-3 rounded-lg border p-6 text-center">
        <CircleCheck className="text-brand size-10" />
        <p className="text-lg font-semibold">Захиалга амжилттай!</p>
        <p className="text-muted-foreground text-sm">
          #{ticket.id} · {ticket.buyerName} · {ticket.quantity} тасалбар
        </p>
        <Button
          variant="outline"
          className="mt-2"
          onClick={() => {
            form.reset();
            setTicket(null);
          }}
        >
          Дахин захиалах
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="bg-surface flex flex-col gap-4 rounded-lg border p-6"
    >
      <p className="font-semibold">Тасалбар захиалах</p>

      <Field data-invalid={!!errors.buyerName}>
        <FieldLabel htmlFor="buyerName">Худалдан авагчийн нэр</FieldLabel>
        <Input id="buyerName" placeholder="Б.Болд" {...form.register("buyerName")} />
        <FieldError>{errors.buyerName?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.quantity}>
        <FieldLabel htmlFor="quantity">Тоо ширхэг (1-5)</FieldLabel>
        <Input
          id="quantity"
          type="number"
          min={1}
          max={5}
          {...form.register("quantity", { valueAsNumber: true })}
        />
        <FieldError>{errors.quantity?.message}</FieldError>
      </Field>

      <Field data-invalid={!!errors.note}>
        <FieldLabel htmlFor="note">Тэмдэглэл (заавал биш)</FieldLabel>
        <Textarea id="note" rows={3} {...form.register("note")} />
        <FieldError>{errors.note?.message}</FieldError>
      </Field>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="bg-brand text-brand-foreground hover:bg-brand/90"
      >
        {isSubmitting ? "Илгээж байна…" : "Захиалах"}
      </Button>
      {!isOpen && (
        <p className="text-muted-foreground text-center text-xs">
          Борлуулалт хаагдсан тул API 409 алдаа буцаана.
        </p>
      )}
    </form>
  );
}
