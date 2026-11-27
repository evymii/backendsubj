import { Skeleton } from "@/components/ui/skeleton";

export default function BookLoading() {
  return (
    <>
      <div className="border-input flex h-20 items-center justify-center border-b md:h-28">
        <Skeleton className="h-7 w-52" />
      </div>
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-8 md:flex-row md:py-[60px]">
        <Skeleton className="aspect-[602/504] w-full md:flex-1" />
        <div className="bg-surface flex w-full flex-col gap-4 rounded-xl p-6 md:w-[345px]">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-40" />
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </>
  );
}
