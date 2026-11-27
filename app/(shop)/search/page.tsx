import { Search } from "lucide-react";
import { listEvents } from "@/lib/api/events";
import { errorMessage } from "@/lib/api/client";
import { EventGrid } from "@/components/events/event-grid";
import { PaginationBar } from "@/components/events/pagination-bar";
import { EmptyState } from "@/components/events/empty-state";
import { ApiErrorState } from "@/components/events/api-error-state";

/** Search results (designs 297:7299 list / 297:7288 empty). `?q=` and `?page=` live in the URL. */
export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const page = typeof sp.page === "string" ? sp.page : "1";

  let result;
  try {
    result = await listEvents({ q, page, limit: 9, sort: "startsAt", order: "asc" });
  } catch (error) {
    return <ApiErrorState message={errorMessage(error)} />;
  }

  const hrefFor = (p: number) => `/search?${new URLSearchParams({ q, page: String(p) })}`;

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-12">
      {/* A plain GET form: submitting reloads this page with ?q= */}
      <form
        action="/search"
        role="search"
        className="border-input bg-background focus-within:ring-ring/50 flex h-9 w-full items-center rounded-md border px-3 focus-within:ring-2 sm:max-w-[263px]"
      >
        <input
          name="q"
          defaultValue={q}
          placeholder="Хайлт"
          aria-label="Хайлт"
          className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
        <button type="submit" aria-label="Хайх">
          <Search className="size-4" />
        </button>
      </form>

      {result.data.length === 0 ? (
        <EmptyState title="Илэрц олдсонгүй" />
      ) : (
        <>
          <p className="text-muted-foreground text-sm">
            {q ? `“${q}” — ` : ""}
            {result.meta.total} илэрц
          </p>
          <EventGrid events={result.data} />
          <PaginationBar page={result.meta.page} pages={result.meta.pages} hrefFor={hrefFor} />
        </>
      )}
    </div>
  );
}
