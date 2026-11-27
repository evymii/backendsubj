import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Step header of the booking screens (design 297:6594): back button + centered title. */
export function BookingHeader({ title, backHref }: { title: string; backHref: string }) {
  return (
    <div className="border-input relative flex h-20 items-center justify-center border-b px-16 md:h-28">
      <Link
        href={backHref}
        aria-label="Буцах"
        className="border-input absolute left-4 flex size-10 items-center justify-center rounded-md border bg-[#1f1f1f] transition-colors hover:bg-[#27272a] md:left-12"
      >
        <ArrowLeft className="size-4" />
      </Link>
      <h1 className="text-center text-xl leading-8 font-semibold md:text-2xl">{title}</h1>
    </div>
  );
}
