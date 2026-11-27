"use client";

import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError, errorMessage } from "@/lib/api/client";
import { updateTicket } from "@/lib/api/tickets";
import { BANKS } from "@/lib/constants";
import type { Ticket } from "@/lib/types";

const schema = z.object({
  refundBank: z.string().min(1, "Банкаа сонгоно уу"),
  refundAccount: z.string().regex(/^\d{6,20}$/, "Дансны дугаар 6-20 оронтой тоо байна"),
  // The API has no holder-name field: it is only checked here, not sent.
  holderName: z.string().trim().min(2, "Эзэмшигчийн нэрийг оруулна уу"),
});
type Values = z.infer<typeof schema>;

const EMPTY: Values = { refundBank: "", refundAccount: "", holderName: "" };

type Props = {
  /** Ticket to cancel; null keeps the dialog closed. */
  ticket: Ticket | null;
  onClose: () => void;
  onDone: () => void;
};

/** Refund request dialog (design 297:7133). */
export function CancelTicketDialog({ ticket, onClose, onDone }: Props) {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const { errors, isSubmitting } = form.formState;

  // Start with an empty form every time a ticket is opened.
  useEffect(() => {
    if (ticket) form.reset(EMPTY);
  }, [ticket, form]);

  async function onSubmit(values: Values) {
    if (!ticket) return;
    try {
      await updateTicket(ticket.id, {
        status: "REFUND_REQUESTED",
        refundBank: values.refundBank,
        refundAccount: values.refundAccount,
      });
      toast.success("Цуцлах хүсэлт илгээгдлээ");
      onDone();
    } catch (error) {
      toast.error(errorMessage(error));
      // Show the message under the input the API complained about.
      if (
        error instanceof ApiError &&
        (error.field === "refundBank" || error.field === "refundAccount")
      ) {
        form.setError(error.field, { message: error.message });
      }
    }
  }

  return (
    <Dialog open={!!ticket} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="bg-background gap-4 rounded-lg p-6 sm:max-w-[462px]">
        <DialogHeader className="gap-1.5">
          <DialogTitle className="text-lg leading-[18px] font-semibold tracking-[-0.45px]">
            Тасалбар цуцлах
          </DialogTitle>
          <DialogDescription className="text-foreground text-base leading-7">
            #{ticket?.id} тасалбараа цуцлахдаа итгэлтэй байна уу?
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <Row label="Банк" htmlFor="refundBank" error={errors.refundBank?.message}>
            <Controller
              control={form.control}
              name="refundBank"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="refundBank"
                    aria-invalid={!!errors.refundBank}
                    className="bg-background dark:bg-background h-10 w-full rounded-md px-3 data-[size=default]:h-10"
                  >
                    <SelectValue placeholder="Сонгох" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {BANKS.map((bank) => (
                      <SelectItem key={bank} value={bank}>
                        {bank}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </Row>
          <Row label="Дансны №" htmlFor="refundAccount" error={errors.refundAccount?.message}>
            <Input
              id="refundAccount"
              inputMode="numeric"
              placeholder="Дансны дугаар"
              aria-invalid={!!errors.refundAccount}
              className="bg-background dark:bg-background h-10 rounded-md px-3"
              {...form.register("refundAccount")}
            />
          </Row>
          <Row label="Нэр" htmlFor="holderName" error={errors.holderName?.message}>
            <Input
              id="holderName"
              placeholder="Эзэмшигчийн нэр"
              aria-invalid={!!errors.holderName}
              className="bg-background dark:bg-background h-10 rounded-md px-3"
              {...form.register("holderName")}
            />
          </Row>
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-10 rounded-md bg-[#18181b] px-4 text-white hover:bg-[#27272a]"
            >
              {isSubmitting ? "Илгээж байна..." : "Цуцлах хүсэлт илгээх"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Right-aligned 80px label + control, error under the control. */
function Row({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[80px_1fr] items-center gap-x-4 gap-y-1">
      <Label htmlFor={htmlFor} className="justify-end text-right">
        {label}
      </Label>
      {children}
      {error && <p className="text-destructive col-start-2 text-sm">{error}</p>}
    </div>
  );
}
