import { Suspense } from "react";
import { EventTicketsTable } from "@/components/admin/event-tickets-table";

/** Tickets of one event (new admin page, same table components). */
export default async function EventTicketsPage({
  params,
}: PageProps<"/admin/events/[id]/tickets">) {
  const { id } = await params;
  return (
    <Suspense>
      <EventTicketsTable eventId={id} />
    </Suspense>
  );
}
