import Link from "next/link";
import { notFound } from "next/navigation";
import { getEvent } from "@/lib/api/events";
import { ApiError, errorMessage } from "@/lib/api/client";
import { ApiErrorState } from "@/components/events/api-error-state";
import { StagePlan } from "@/components/events/stage-plan";
import { BookingHeader } from "@/components/booking/booking-header";
import { TicketPicker } from "@/components/booking/ticket-picker";
import type { EventDetail } from "@/lib/types";

/** Cart (design 297:6593): stage plan + tier steppers. */
export default async function BookPage({ params }: PageProps<"/events/[id]/book">) {
  const { id } = await params;

  let event: EventDetail;
  try {
    event = await getEvent(id);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) notFound();
    return <ApiErrorState message={errorMessage(error)} />;
  }

  return (
    <>
      <BookingHeader title="Тасалбар захиалах" backHref={`/events/${event.id}`} />
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-8 md:flex-row md:items-start md:py-[60px]">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <p className="text-lg leading-7 font-semibold">{event.title}</p>
          <StagePlan className="mx-auto max-w-[602px]" />
        </div>
        <div className="w-full md:w-[345px] md:shrink-0">
          {event.isOpen ? (
            <TicketPicker event={event} />
          ) : (
            <div className="bg-surface flex flex-col items-center gap-4 rounded-xl p-6 text-center">
              <p className="text-sm">Энэ тоглолтын тасалбарын борлуулалт хаагдсан байна.</p>
              <Link href={`/events/${event.id}`} className="text-brand text-sm underline">
                Тоглолт руу буцах
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
