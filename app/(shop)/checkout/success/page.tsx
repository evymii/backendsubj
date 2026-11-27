"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { TIER_LABEL } from "@/lib/pricing";
import { useBooking, type BookingDraft } from "@/lib/booking";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Success (design 297:6859). The finished draft is copied into local state and
 * removed from storage, so the next booking starts clean.
 */
export default function SuccessPage() {
  const { draft, ready, setDraft } = useBooking();
  const [order, setOrder] = useState<BookingDraft | null>(null);

  useEffect(() => {
    if (ready && draft?.ticket) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- keep a copy before clearing the draft
      setOrder(draft);
      setDraft(null);
    }
  }, [ready, draft, setDraft]);

  const shown = order ?? draft;
  const ticket = shown?.ticket;

  if (!ready) {
    return (
      <div className="mx-auto flex w-full max-w-[345px] flex-col items-center gap-4 px-4 py-[172px]">
        <Skeleton className="size-[100px] rounded-full" />
        <Skeleton className="h-6 w-48" />
      </div>
    );
  }

  if (!shown || !ticket) {
    return (
      <div className="flex flex-col items-center gap-4 px-4 py-24 text-center">
        <p className="text-lg">Идэвхтэй захиалга алга байна.</p>
        <p className="text-muted-foreground text-sm">
          Хийсэн захиалгаа захиалгын түүхээс харна уу.
        </p>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="h-9 rounded-md">
            <Link href="/account/orders">Захиалгын түүх</Link>
          </Button>
          <Button asChild className="h-9 rounded-md">
            <Link href="/">Нүүр хуудас</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col items-center gap-6 px-4 py-24 md:py-[172px]">
      <Image src="/images/auth/success-check.svg" alt="" width={100} height={100} />
      <div className="flex flex-col items-center gap-6 text-center">
        <p className="text-lg leading-8">Захиалга амжилттай</p>
        <p className="text-base leading-snug font-light opacity-50">
          Таны имэйл хаяг руу <span className="font-bold">#{ticket.id} тасалбар</span> амжилттай
          илгээгдлээ
        </p>
      </div>

      <dl className="bg-surface grid w-full grid-cols-2 gap-y-2 rounded-xl p-6 text-sm">
        <dt className="text-muted-foreground">Захиалгын дугаар</dt>
        <dd className="text-right font-semibold">#{ticket.id}</dd>
        <dt className="text-muted-foreground">Тоглолт</dt>
        <dd className="text-right">{shown.eventTitle}</dd>
        <dt className="text-muted-foreground">Тасалбар</dt>
        <dd className="text-right">
          {TIER_LABEL[ticket.tier]} x {ticket.quantity}
        </dd>
        <dt className="text-muted-foreground">Нийт дүн</dt>
        <dd className="text-right font-bold">{formatPrice(ticket.unitPrice * ticket.quantity)}</dd>
      </dl>

      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <Button asChild variant="outline" className="h-9 flex-1 rounded-md">
          <Link href="/account/orders">Захиалгын түүх</Link>
        </Button>
        <Button asChild className="h-9 flex-1 rounded-md">
          <Link href="/">Нүүр хуудас</Link>
        </Button>
      </div>
    </div>
  );
}
