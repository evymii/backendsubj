"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import type { Ticket } from "@/lib/types";
import { updateTicket, type TicketUpdateInput } from "@/lib/api/tickets";
import { ApiError, errorMessage } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormLabel } from "./form-label";

const schema = z.object({
  quantity: z
    .string()
    .trim()
    .regex(/^[1-5]$/, "1-5 хооронд бүхэл тоо"),
  note: z.string().trim().max(500),
});
type Values = z.infer<typeof schema>;

type Props = {
  /** The ticket being edited; null = closed. */
  ticket: Ticket | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

/** Edit a ticket: only quantity and note can change (PATCH /tickets/:id). */
export function TicketFormDialog({ ticket, onOpenChange, onSaved }: Props) {
  return (
    <Dialog open={ticket !== null} onOpenChange={onOpenChange}>
      <DialogContent className="gap-6 rounded-md p-6 sm:max-w-[420px]">
        <DialogTitle className="text-2xl font-semibold tracking-[-0.6px]">
          Тасалбар засах
        </DialogTitle>
        {ticket && (
          <TicketForm ticket={ticket} onSaved={onSaved} onDone={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function TicketForm({
  ticket,
  onSaved,
  onDone,
}: {
  ticket: Ticket;
  onSaved: () => void;
  onDone: () => void;
}) {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { quantity: String(ticket.quantity), note: ticket.note ?? "" },
  });
  const { errors, isSubmitting } = form.formState;

  async function onSubmit(values: Values) {
    // PATCH only the changed fields.
    const changes: TicketUpdateInput = {};
    const quantity = Number(values.quantity);
    const note = values.note || null;
    if (quantity !== ticket.quantity) changes.quantity = quantity;
    if (note !== ticket.note) changes.note = note;
    if (Object.keys(changes).length === 0) return onDone();

    try {
      await updateTicket(ticket.id, changes);
      toast.success("Тасалбар шинэчлэгдлээ");
      onSaved();
      onDone();
    } catch (error) {
      toast.error(errorMessage(error));
      if (error instanceof ApiError && (error.field === "quantity" || error.field === "note")) {
        form.setError(error.field, { message: error.message });
      }
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <p className="text-muted-foreground text-sm">
        Худалдан авагч: <b className="text-foreground">{ticket.buyerName}</b>
      </p>
      <Field data-invalid={!!errors.quantity} className="gap-2">
        <FormLabel htmlFor="ticket-quantity" required>
          Тоо ширхэг (1-5)
        </FormLabel>
        <Input
          id="ticket-quantity"
          inputMode="numeric"
          className="h-10 rounded-md px-3"
          {...form.register("quantity")}
        />
        <FieldError errors={[errors.quantity]} />
      </Field>
      <Field data-invalid={!!errors.note} className="gap-2">
        <FormLabel htmlFor="ticket-note">Тэмдэглэл</FormLabel>
        <Textarea id="ticket-note" rows={3} className="rounded-md" {...form.register("note")} />
        <FieldError errors={[errors.note]} />
      </Field>
      <Button type="submit" className="mt-2 h-9 w-full rounded-md" disabled={isSubmitting}>
        {isSubmitting ? "Хадгалж байна…" : "Хадгалах"}
      </Button>
    </form>
  );
}
