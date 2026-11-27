"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { TicketStatus, TicketWithEvent } from "@/lib/types";
import { updateTicket } from "@/lib/api/tickets";
import { errorMessage } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type Props = {
  ticket: TicketWithEvent | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

/** "Төлөв өөрчлөх" (design 297:7805): mark the refund as sent, or reject it. */
export function RefundStatusDialog({ ticket, onOpenChange, onSaved }: Props) {
  const [pending, setPending] = useState<TicketStatus | null>(null);

  async function setStatus(status: "REFUNDED" | "REFUND_REJECTED") {
    if (!ticket) return;
    setPending(status);
    try {
      await updateTicket(ticket.id, { status });
      toast.success(status === "REFUNDED" ? "Шилжүүлсэн гэж тэмдэглэлээ" : "Хүсэлтийг татгалзлаа");
      onSaved();
      onOpenChange(false);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(null);
    }
  }

  return (
    <Dialog open={ticket !== null} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 rounded-md p-6 sm:max-w-[343px]">
        <div className="flex flex-col gap-2">
          <DialogTitle className="text-lg font-semibold">Төлөв өөрчлөх</DialogTitle>
          <DialogDescription className="text-base">
            “{ticket?.buyerName}” харилцагчийн төлбөрийн буцаалтыг шилжүүлсэн үү
          </DialogDescription>
        </div>
        <div className="flex flex-col gap-2">
          <Button
            className="h-9 w-full rounded-md"
            disabled={pending !== null}
            onClick={() => setStatus("REFUNDED")}
          >
            {pending === "REFUNDED" ? "Хадгалж байна…" : "Шилжүүлсэн"}
          </Button>
          <Button
            variant="outline"
            className="text-destructive hover:text-destructive h-9 w-full rounded-md"
            disabled={pending !== null}
            onClick={() => setStatus("REFUND_REJECTED")}
          >
            {pending === "REFUND_REJECTED" ? "Хадгалж байна…" : "Татгалзах"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
