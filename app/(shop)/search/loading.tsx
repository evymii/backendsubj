import { Skeleton } from "@/components/ui/skeleton";
import { EventGridSkeleton } from "@/components/events/event-grid";

export default function SearchLoading() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-12">
      <Skeleton className="h-9 w-full sm:max-w-[263px]" />
      <EventGridSkeleton count={6} />
    </div>
  );
}
