import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import type { Event } from "@/lib/types";
import { eventImage, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Event card (design 297:7180), without prices. */
export function EventCard({ event, className }: { event: Event; className?: string }) {
  return (
    <Link
      href={`/events/${event.id}`}
      className={cn(
        "group bg-surface hover:border-border relative flex flex-col overflow-hidden rounded-lg border border-[#18181b] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_32px_-12px_rgba(0,183,244,0.35)]",
        className,
      )}
    >
      <div className="bg-muted relative h-[181px] w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- small local decoration */}
        <img
          src={eventImage(event.id)}
          alt=""
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <span
          className={cn(
            "absolute top-3 right-3 rounded-md px-2 py-1 text-xs backdrop-blur",
            event.isOpen
              ? "bg-brand/90 text-brand-foreground"
              : "bg-background/80 text-muted-foreground",
          )}
        >
          {event.isOpen ? "Зарагдаж байна" : "Хаагдсан"}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-6 px-6 py-8">
        <div className="flex flex-col gap-1">
          <p className="line-clamp-2 text-xl leading-6 break-words">{event.title}</p>
          <p className="text-muted-foreground text-base font-light tracking-[-0.4px]">
            {event.organizer?.name ?? "Зохион байгуулагчгүй"}
          </p>
        </div>
        <div className="mt-auto flex items-start justify-between gap-4 text-sm leading-none text-[#a1a1aa]">
          <span className="flex items-center gap-2 whitespace-nowrap">
            <Clock className="size-4" />
            {event.year} · {formatDuration(event.durationMin)}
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
