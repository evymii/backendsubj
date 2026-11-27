"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/session";
import { useBooking } from "@/lib/booking";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookingHeader } from "@/components/booking/booking-header";
import { BuyerForm, type BuyerValues } from "@/components/booking/buyer-form";
import { OrderSummary } from "@/components/booking/order-summary";

/** Checkout (design 297:6765): buyer info + order summary. Needs a logged-in customer. */
export default function CheckoutPage() {
  const router = useRouter();
  const { user, ready } = useSession();
  const { draft, ready: draftReady, updateDraft } = useBooking();

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/checkout");
  }, [ready, user, router]);

  useEffect(() => {
    // Already paid → nothing to edit here any more.
    if (draftReady && draft?.ticket) router.replace("/checkout/success");
  }, [draftReady, draft, router]);

  function onSubmit(values: BuyerValues) {
    updateDraft({ buyer: { ...values, name: values.name.trim() } });
    router.push("/checkout/payment");
  }

  if (!ready || !user || !draftReady || draft?.ticket) {
    return <CheckoutSkeleton />;
  }

  if (!draft) {
    return (
      <>
        <BookingHeader title="Захиалга баталгаажуулах" backHref="/events" />
        <div className="flex flex-col items-center gap-4 px-4 py-24 text-center">
          <p className="text-lg">Сонгосон тасалбар алга байна.</p>
          <Button asChild className="h-9 rounded-md px-4">
            <Link href="/events">Тоглолт сонгох</Link>
          </Button>
        </div>
      </>
    );
  }

  const defaults: BuyerValues = draft.buyer ?? {
    name: user.name,
    email: user.email,
    phone: user.phone,
    note: "",
  };

  return (
    <>
      <BookingHeader title="Захиалга баталгаажуулах" backHref={`/events/${draft.eventId}/book`} />
      <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-8 md:flex-row md:items-start md:py-[60px]">
        <div className="min-w-0 flex-1">
          <BuyerForm defaultValues={defaults} onSubmit={onSubmit} />
        </div>
        <aside className="bg-surface flex w-full flex-col gap-6 rounded-xl p-6 md:w-[440px] md:shrink-0">
          <div className="flex items-start justify-between gap-4 text-sm leading-5">
            <span className="font-light opacity-50">{draft.eventTitle}</span>
            <span className="font-bold whitespace-nowrap">x {draft.quantity}</span>
          </div>
          <OrderSummary tier={draft.tier} quantity={draft.quantity} unitPrice={draft.unitPrice} />
          <Button type="submit" form="buyer-form" className="h-9 w-full rounded-md">
            Үргэлжлүүлэх
          </Button>
        </aside>
      </div>
    </>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-[60px] md:flex-row">
      <Skeleton className="h-[420px] flex-1 rounded-xl" />
      <Skeleton className="h-[220px] w-full rounded-xl md:w-[440px]" />
    </div>
  );
}
