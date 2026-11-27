import Link from "next/link";
import { Clock } from "lucide-react";
import type { TicketWithEvent } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/account/status-badge";
import { formatDate, formatPrice, formatTime } from "@/lib/format";
import { TIER_COLOR, TIER_LABEL } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/** One order in the history (design "Ticket card" 297:6957). */
export function OrderCard({
  ticket,
  onCancel,
}: {
  ticket: TicketWithEvent;
  onCancel: (ticket: TicketWithEvent) => void;
}) {
  const { event } = ticket;
  const color = TIER_COLOR[ticket.tier];

  return (
    <article className="bg-surface flex flex-col gap-4 rounded-lg px-4 pt-6 pb-4 md:px-8 md:pt-8 md:pb-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base leading-7">
          <p className="flex gap-2">
            <span className="opacity-50">Захиалгын дугаар:</span>
            <span>#{ticket.id}</span>
          </p>
          <p className="flex items-center gap-2">
            <Clock className="size-4" />
            {formatDate(ticket.createdAt)}
          </p>
        </div>
        {ticket.status === "PAID" ? (
          <Button
            variant="secondary"
            className="h-7 rounded-md px-3"
            onClick={() => onCancel(ticket)}
          >
            Цуцлах
          </Button>
        ) : (
          <p className="flex items-center gap-2">
            <span className="text-base leading-7 opacity-50">Төлөв:</span>
            <StatusBadge status={ticket.status} />
          </p>
        )}
      </div>

      <Link href={`/events/${event.id}`} className="group flex items-center gap-3">
        <div className="bg-muted h-12 w-16 shrink-0 overflow-hidden rounded-md">
          {event.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- URL can be any host the admin enters
            <img src={event.imageUrl} alt="" className="size-full object-cover" loading="lazy" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium group-hover:underline">{event.title}</p>
          <p className="text-muted-foreground truncate text-sm">
            {formatDate(event.startsAt)} {formatTime(event.startsAt)} · {event.venue.name}
          </p>
        </div>
      </Link>

      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded-md border border-dashed border-white/10 px-4 py-4 md:px-6">
          <span className={cn("size-3 shrink-0 rounded-full", color.bg)} />
          <span className={cn("text-sm font-bold md:w-[132px]", color.text)}>
            {TIER_LABEL[ticket.tier]} тасалбар
          </span>
          <span className="ml-auto flex items-center gap-2 whitespace-nowrap">
            <span className="opacity-50">{formatPrice(ticket.unitPrice)}</span>
            <span className="text-sm font-light opacity-50">x {ticket.quantity}</span>
            <span>{formatPrice(ticket.unitPrice * ticket.quantity)}</span>
          </span>
        </div>
        <div className="flex items-center gap-2 px-4 py-3 md:px-6">
          <span className="flex-1 text-sm font-light">Төлсөн дүн</span>
          <span className="text-xl font-bold">
            {formatPrice(ticket.unitPrice * ticket.quantity)}
          </span>
        </div>
        {ticket.refundBank && (
          <p className="text-muted-foreground px-4 text-xs md:px-6">
            Буцаалтын данс: {ticket.refundBank} · {ticket.refundAccount}
          </p>
        )}
      </div>
    </article>
  );
}

/** Same shape as OrderCard, shown while loading. */
export function OrderCardSkeleton() {
  return (
    <div className="bg-surface flex flex-col gap-4 rounded-lg px-4 pt-6 pb-4 md:px-8 md:pt-8 md:pb-6">
      <div className="flex justify-between">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-7 w-20" />
      </div>
      <div className="flex items-center gap-3">
        <Skeleton className="h-12 w-16" />
        <Skeleton className="h-10 w-56" />
      </div>
      <Skeleton className="h-[54px]" />
      <Skeleton className="h-11" />
    </div>
  );
}
