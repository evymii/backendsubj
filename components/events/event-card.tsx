import Link from "next/link";
import { Calendar, MapPin } from "lucide-react";
import type { Event } from "@/lib/types";
import { formatPrice, formatShortDate } from "@/lib/format";
import { lowestOriginalPrice, lowestPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/** Ticket card (design 297:7180, variants "Default" / "with Discount"). */
export function EventCard({ event, className }: { event: Event; className?: string }) {
  const hasDiscount = event.discountPercent > 0;

  return (
    <Link
      href={`/events/${event.id}`}
      className={cn(
        "group bg-surface hover:border-border relative flex flex-col overflow-hidden rounded-lg border border-[#18181b] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_-12px_rgba(0,183,244,0.35)]",
        className,
      )}
    >
      <div className="bg-muted relative h-[181px] w-full overflow-hidden">
        {event.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- URL can be any host the admin enters
          <img
            src={event.imageUrl}
            alt={event.title}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        )}
        {!event.isOpen && (
          <span className="bg-background/80 text-muted-foreground absolute top-3 right-3 rounded-md px-2 py-1 text-xs backdrop-blur">
            Борлуулалт хаагдсан
          </span>
        )}
      </div>

      {hasDiscount && (
        <span className="bg-destructive absolute top-[167px] left-[23px] rounded-lg p-2 text-base leading-none font-bold text-[#fafafa]">
          {event.discountPercent}%
        </span>
      )}

      <div className="flex flex-1 flex-col gap-6 px-6 py-8">
        <div className="flex flex-col gap-1">
          <p className="line-clamp-2 text-xl leading-5 break-words">{event.title}</p>
          <p className="text-muted-foreground text-base leading-none font-light tracking-[-0.4px]">
            {event.organizer?.name ?? "Зохион байгуулагчгүй"}
          </p>
          <div className="flex items-end gap-2 pt-6 whitespace-nowrap">
            <span className="text-2xl leading-5 font-bold">{formatPrice(lowestPrice(event))}</span>
            {hasDiscount && (
              <span className="text-base leading-none font-light line-through opacity-50">
                {formatPrice(lowestOriginalPrice(event))}
              </span>
            )}
          </div>
        </div>
        <div className="mt-auto flex items-start justify-between gap-4 text-base leading-none tracking-[-0.4px] text-[#a1a1aa]">
          <span className="flex items-center gap-2">
            <Calendar className="size-4" />
            {formatShortDate(event.startsAt)}
          </span>
          <span className="flex min-w-0 items-center gap-2 uppercase">
            <MapPin className="size-4 shrink-0" />
            <span className="truncate">{event.venue.name}</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
