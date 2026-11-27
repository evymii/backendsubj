import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder shaped like the detail page (hero, info column, tier rows). */
export default function EventDetailLoading() {
  return (
    <>
      <div className="bg-surface relative h-[250px] w-full">
        <div className="mx-auto flex h-full max-w-[1100px] flex-col justify-center gap-4 px-4">
          <Skeleton className="h-7 w-24 rounded-2xl" />
          <Skeleton className="h-10 w-2/3 max-w-[514px]" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-[942px] flex-col gap-8 px-4 py-12 md:flex-row">
        <div className="flex flex-1 flex-col gap-6">
          <div className="flex justify-between">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-36" />
          </div>
          <Skeleton className="aspect-[602/504] w-full" />
        </div>
        <div className="flex w-full flex-col gap-2 md:w-[345px]">
          <Skeleton className="mb-2 h-4 w-40" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-[52px] w-full" />
          ))}
          <Skeleton className="mt-2 h-9 w-full" />
        </div>
      </div>
    </>
  );
}
