import { Suspense } from "react";
import { listEvents, type EventFilters as Filters } from "@/lib/api/events";
import { listVenues } from "@/lib/api/venues";
import { listOrganizers } from "@/lib/api/organizers";
import { ApiError, errorMessage } from "@/lib/api/client";
import { EventGrid } from "@/components/events/event-grid";
import { EventFilters } from "@/components/events/event-filters";
import { PaginationBar } from "@/components/events/pagination-bar";
import { EmptyState } from "@/components/events/empty-state";
import { ApiErrorState } from "@/components/events/api-error-state";

const KEYS = [
  "q",
  "venueId",
  "organizerId",
  "minYear",
  "maxYear",
  "isOpen",
  "sort",
  "order",
  "page",
];

/** Home = event list (design 297:6494). All filters live in the query string. */
export default async function HomePage({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const query: Record<string, string> = {};
  for (const key of KEYS) {
    const value = sp[key];
    if (typeof value === "string" && value !== "") query[key] = value;
  }

  let venues, organizers;
  try {
    [venues, organizers] = await Promise.all([
      listVenues({ limit: 50 }),
      listOrganizers({ limit: 50 }),
    ]);
  } catch (error) {
    return <ApiErrorState message={errorMessage(error)} />;
  }

  // A bad filter value (e.g. minYear > maxYear) comes back as 400 — show its message.
  let result = null;
  let filterError: string | null = null;
  try {
    const filters: Filters = { sort: "createdAt", order: "desc", limit: 9, ...query };
    result = await listEvents(filters);
  } catch (error) {
    if (error instanceof ApiError && error.status === 400) filterError = error.message;
    else return <ApiErrorState message={errorMessage(error)} />;
  }

  const hrefFor = (page: number) => `/?${new URLSearchParams({ ...query, page: String(page) })}`;

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-12">
      <h1 className="text-3xl font-bold">Тоглолт, арга хэмжээ</h1>

      <Suspense>
        <EventFilters venues={venues.data} organizers={organizers.data} />
      </Suspense>

      {filterError && (
        <p className="border-destructive/40 bg-destructive/10 text-destructive rounded-md border px-4 py-3 text-sm">
          {filterError}
        </p>
      )}

      {result && result.data.length === 0 && (
        <EmptyState
          title="Тоглолт олдсонгүй"
          description="Шүүлтүүрээ өөрчлөөд дахин оролдоно уу."
        />
      )}

      {result && result.data.length > 0 && (
        <>
          <p className="text-muted-foreground text-sm">Нийт {result.meta.total} тоглолт</p>
          <EventGrid events={result.data} />
          <PaginationBar page={result.meta.page} pages={result.meta.pages} hrefFor={hrefFor} />
        </>
      )}
    </div>
  );
}
