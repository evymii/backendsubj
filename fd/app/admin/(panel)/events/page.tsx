import { Suspense } from "react";
import { EventsTable } from "@/components/admin/events-table";

/** Admin "Тасалбар" list (design 297:7432). Filters/page live in the URL. */
export default function AdminEventsPage() {
  return (
    <Suspense>
      <EventsTable />
    </Suspense>
  );
}
