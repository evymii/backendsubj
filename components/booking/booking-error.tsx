import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Shown when POST /events/:id/tickets fails (design 297:6674):
 * 409 sold out / already bought / closed, 400 validation.
 */
export function BookingError({ message, eventId }: { message: string; eventId: number }) {
  return (
    <div
      role="alert"
      className="bg-surface border-destructive/40 flex flex-col items-center gap-4 rounded-xl border p-6 text-center"
    >
      <span className="bg-destructive/15 flex size-14 items-center justify-center rounded-full">
        <TriangleAlert className="text-destructive size-6" />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-lg leading-7 font-semibold">Захиалга амжилтгүй боллоо</p>
        <p className="text-destructive text-sm leading-5">{message}</p>
      </div>
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <Button asChild variant="outline" className="h-9 flex-1 rounded-md">
          <Link href={`/events/${eventId}`}>Тоглолт руу буцах</Link>
        </Button>
        <Button asChild className="h-9 flex-1 rounded-md">
          <Link href={`/events/${eventId}/book`}>Тоо ширхэг өөрчлөх</Link>
        </Button>
      </div>
    </div>
  );
}
