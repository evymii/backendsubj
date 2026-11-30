import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder shaped like the detail page (hero, facts, form). */
export default function EventDetailLoading() {
  return (
    <>
      <div className="bg-surface h-[250px] w-full">
        <div className="mx-auto flex h-full max-w-[1100px] flex-col justify-center gap-4 px-4">
          <Skeleton className="h-7 w-28 rounded-2xl" />
          <Skeleton className="h-10 w-2/3 max-w-[514px]" />
        </div>
      </div>
      <div className="mx-auto flex w-full max-w-[942px] flex-col gap-8 px-4 py-12 md:flex-row">
        <div className="flex flex-1 flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-1/2" />
          ))}
          <Skeleton className="h-14 w-full" />
        </div>
        <Skeleton className="h-[360px] w-full md:w-[345px]" />
      </div>
    </>
  );
}
