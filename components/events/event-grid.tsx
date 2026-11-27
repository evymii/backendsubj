import type { Event } from "@/lib/types";
import { EventCard } from "@/components/events/event-card";
import { Skeleton } from "@/components/ui/skeleton";

export function EventGrid({ events }: { events: Event[] }) {
  return (
    <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
}

/** Loading placeholder shaped like the ticket cards. */
export function EventGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-surface overflow-hidden rounded-lg border border-[#18181b]">
          <Skeleton className="h-[181px] w-full rounded-none" />
          <div className="flex flex-col gap-3 px-6 py-8">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="mt-4 h-6 w-1/2" />
            <div className="mt-4 flex justify-between">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
