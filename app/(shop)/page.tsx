import Link from "next/link";
import { listEvents } from "@/lib/api/events";
import { errorMessage } from "@/lib/api/client";
import { EventHero } from "@/components/events/event-hero";
import { EventGrid } from "@/components/events/event-grid";
import { ApiErrorState } from "@/components/events/api-error-state";
import { Button } from "@/components/ui/button";

async function loadHome() {
  const [featured, upcoming] = await Promise.all([
    listEvents({ isFeatured: true, isOpen: true, sort: "startsAt", order: "asc", limit: 5 }),
    listEvents({ isOpen: true, sort: "startsAt", order: "asc", limit: 9 }),
  ]);
  return { featured, upcoming };
}

/** Home (design 297:6466). */
export default async function HomePage() {
  const result = await loadHome().catch((error: unknown) => errorMessage(error));
  if (typeof result === "string") return <ApiErrorState message={result} />;
  const { featured, upcoming } = result;

  return (
    <div className="flex flex-col items-center gap-12 pb-12">
      <EventHero events={featured.data} />
      <div className="flex w-full max-w-[1100px] flex-col items-center gap-10 px-4">
        <EventGrid events={upcoming.data} />
        {upcoming.meta.total > upcoming.data.length && (
          <Button variant="outline" className="h-9 px-6 font-light" asChild>
            <Link href="/events">Бүх тоглолтыг харах</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
