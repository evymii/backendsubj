import { notFound } from "next/navigation";
import { CalendarDays, Clock, MapPin, Ticket, User } from "lucide-react";
import type { EventDetail } from "@/lib/types";
import { getEvent } from "@/lib/api/events";
import { ApiError, errorMessage } from "@/lib/api/client";
import { eventImage, formatDuration } from "@/lib/format";
import { ApiErrorState } from "@/components/events/api-error-state";
import { BookingForm } from "@/components/events/booking-form";

/** Event detail (design 297:6519) + booking form. */
export default async function EventDetailPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;

  let event: EventDetail;
  try {
    event = await getEvent(id);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    return <ApiErrorState message={errorMessage(error)} />;
  }

  const facts = [
    { icon: CalendarDays, label: "Он", value: String(event.year) },
    { icon: Clock, label: "Үргэлжлэх хугацаа", value: formatDuration(event.durationMin) },
    { icon: MapPin, label: "Байршил", value: event.venue.name },
    { icon: User, label: "Зохион байгуулагч", value: event.organizer?.name ?? "—" },
  ];

  return (
    <>
      <section className="relative h-[250px] w-full overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- small local decoration */}
        <img
          src={eventImage(event.id)}
          alt=""
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-[#0d0d0f]" />
        <div className="relative mx-auto flex h-full max-w-[1100px] flex-col justify-center gap-4 px-4">
          <span
            className={
              event.isOpen
                ? "bg-brand text-brand-foreground self-start rounded-2xl px-3 py-1.5 text-sm"
                : "self-start rounded-2xl border border-white/20 px-3 py-1.5 text-sm"
            }
          >
            {event.isOpen ? "Зарагдаж байна" : "Борлуулалт хаагдсан"}
          </span>
          <h1 className="text-3xl leading-tight font-bold md:text-5xl">{event.title}</h1>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-[942px] flex-col gap-8 px-4 py-12 md:flex-row md:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                <div>
                  <dt className="text-muted-foreground text-xs">{label}</dt>
                  <dd>{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          {event.description && (
            <p className="text-muted-foreground leading-6 font-light">{event.description}</p>
          )}

          {/* Bonus stats from the API */}
          <div className="bg-surface flex flex-wrap gap-8 rounded-lg border p-4 text-sm">
            <span className="flex items-center gap-2">
              <Ticket className="size-4" /> Захиалга: <b>{event.stats.ticketCount}</b>
            </span>
            <span>
              Нийт тасалбар: <b>{event.stats.totalQuantity}</b>
            </span>
            <span>
              Дундаж тоо: <b>{event.stats.avgQuantity}</b>
            </span>
          </div>
        </div>

        <aside className="w-full md:sticky md:top-28 md:w-[345px] md:shrink-0">
          <BookingForm eventId={event.id} isOpen={event.isOpen} />
        </aside>
      </section>
    </>
  );
}
