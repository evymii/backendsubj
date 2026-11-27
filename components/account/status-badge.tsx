import type { TicketStatus } from "@/lib/types";
import { STATUS_LABEL } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STYLE: Record<TicketStatus, string> = {
  PAID: "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  REFUND_REQUESTED: "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  REFUNDED: "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  REFUND_REJECTED: "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400",
};

/** Ticket status pill, shared by order history and the admin refunds table. */
export function StatusBadge({ status, className }: { status: TicketStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLE[status],
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
