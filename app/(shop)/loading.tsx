import { EventGridSkeleton } from "@/components/events/event-grid";

export default function HomeLoading() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-12">
      <EventGridSkeleton />
    </div>
  );
}
