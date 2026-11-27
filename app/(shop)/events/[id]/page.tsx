import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Clock, MapPin } from "lucide-react";
import type { Event, EventDetail } from "@/lib/types";
import { getEvent } from "@/lib/api/events";
import { listVenueEvents } from "@/lib/api/venues";
import { ApiError, errorMessage } from "@/lib/api/client";
import { formatDate, formatShortDate, formatTime } from "@/lib/format";
import { TIER_ORDER, remaining } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { ApiErrorState } from "@/components/events/api-error-state";
import { EventGrid } from "@/components/events/event-grid";
import { StagePlan } from "@/components/events/stage-plan";
import { TierList } from "@/components/events/tier-list";

/** Event detail (design 297:6519). */
export default async function EventDetailPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;

  let event: EventDetail;
  try {
    event = await getEvent(id);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    return <ApiErrorState message={errorMessage(error)} />;
  }

  // Related events at the same venue — not critical, so an error just hides the section.
  let related: Event[] = [];
  try {
    const result = await listVenueEvents(event.venueId, { limit: 6 });
    related = result.data.filter((e) => e.id !== event.id);
  } catch {
    related = [];
  }

  const guests = (event.specialGuests ?? "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  // Doors open one hour before the start.
  const doorsOpen = event.startsAt
    ? new Date(new Date(event.startsAt).getTime() - 60 * 60 * 1000).toISOString()
    : null;
  const soldOut = TIER_ORDER.every((tier) => remaining(event, tier) === 0);

  return (
    <>
      {/* Hero (297:6521) */}
      <section className="relative h-[250px] w-full overflow-hidden">
        {event.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- admin-entered URL
          <img src={event.imageUrl} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-[#0d0d0f]" />
        <div className="relative mx-auto flex h-full max-w-[1100px] flex-col justify-center gap-6 px-4">
          <div className="flex flex-col items-start gap-3">
            {event.organizer && (
              <span className="rounded-2xl border border-[#fafafa]/20 px-3 py-1.5 text-base leading-none tracking-[-0.4px]">
                {event.organizer.name}
              </span>
            )}
            <h1 className="text-3xl leading-tight font-bold tracking-[0.96px] md:text-5xl">
              {event.title}
            </h1>
          </div>
          <p className="flex items-center gap-2 text-base leading-none font-bold tracking-[-0.4px]">
            <Calendar className="size-4" />
            <span className="opacity-80">{formatShortDate(event.startsAt)}</span>
          </p>
        </div>
      </section>

      {/* Info + buy section (297:6536) */}
      <section className="border-input border-b">
        <div className="mx-auto flex max-w-[942px] flex-col gap-8 px-4 py-12 md:flex-row md:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 text-base leading-none tracking-[-0.4px]">
              <div className="flex items-center gap-6">
                <span className="flex items-center gap-2">
                  <Calendar className="size-4" />
                  {formatDate(event.startsAt)}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="size-4" />
                  {formatTime(event.startsAt)}
                </span>
              </div>
              <span className="flex items-center gap-2">
                <MapPin className="size-4" />
                <span className="underline">{event.venue.name}</span>
              </span>
            </div>

            <div className="flex flex-col gap-2 text-sm leading-5">
              {event.description && (
                <p className="text-muted-foreground mb-2 font-light">{event.description}</p>
              )}
              {guests.length > 0 && (
                <>
                  <p className="font-light">Special Artist</p>
                  <ul className="list-disc ps-5 font-semibold">
                    {guests.map((guest) => (
                      <li key={guest}>{guest}</li>
                    ))}
                  </ul>
                </>
              )}
              <p className="font-light">Тоглолтын цагийн хуваарь:</p>
              <ul className="list-disc ps-5 font-semibold">
                <li>Хаалга нээгдэх: {formatTime(doorsOpen)}</li>
                <li>Тоглолт эхлэх: {formatTime(event.startsAt)}</li>
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-sm leading-5 font-medium">Stage plan:</p>
              <StagePlan />
            </div>
          </div>

          <aside className="flex w-full flex-col gap-4 md:sticky md:top-6 md:w-[345px] md:shrink-0">
            <p className="text-sm leading-5 font-light opacity-50">Тасалбарын төрөл, үнэ</p>
            {event.discountPercent > 0 && (
              <span className="bg-destructive self-start rounded-lg p-2 text-sm leading-none font-bold">
                {event.discountPercent}% хямдрал
              </span>
            )}
            <TierList event={event} />
            {event.isOpen && !soldOut ? (
              <Button asChild className="h-9 w-full rounded-md">
                <Link href={`/events/${event.id}/book`}>Тасалбар захиалах</Link>
              </Button>
            ) : (
              <>
                <Button disabled className="h-9 w-full rounded-md">
                  Тасалбар захиалах
                </Button>
                <p className="text-muted-foreground text-center text-xs">
                  {event.isOpen
                    ? "Бүх тасалбар зарагдаж дууссан байна."
                    : "Энэ тоглолтын тасалбарын борлуулалт хаагдсан байна."}
                </p>
              </>
            )}
          </aside>
        </div>
      </section>

      {/* Related (297:6582) */}
      {related.length > 0 && (
        <section className="mx-auto flex w-full max-w-[1100px] flex-col gap-6 px-4 py-16">
          <h2 className="text-xl leading-5">Холбоотой эвент болон тоглолтууд</h2>
          <EventGrid events={related} />
        </section>
      )}
    </>
  );
}
