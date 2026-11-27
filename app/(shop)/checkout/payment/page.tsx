"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createTicket } from "@/lib/api/tickets";
import { errorMessage } from "@/lib/api/client";
import { formatPrice } from "@/lib/format";
import { TIER_LABEL } from "@/lib/pricing";
import { useSession } from "@/lib/session";
import { useBooking } from "@/lib/booking";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BookingHeader } from "@/components/booking/booking-header";
import { BookingError } from "@/components/booking/booking-error";
import { PAYMENT_METHODS, PaymentMethods } from "@/components/booking/payment-methods";

/** Payment (designs 297:6816 / 297:6836). The payment itself is simulated. */
export default function PaymentPage() {
  const router = useRouter();
  const { user, ready } = useSession();
  const { draft, ready: draftReady, updateDraft } = useBooking();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && !user) router.replace("/login?next=/checkout");
  }, [ready, user, router]);

  useEffect(() => {
    if (!draftReady) return;
    if (draft?.ticket) router.replace("/checkout/success");
    else if (!draft?.buyer) router.replace("/checkout"); // buyer info comes first
  }, [draftReady, draft, router]);

  if (!ready || !user || !draftReady || !draft?.buyer || draft.ticket) {
    return (
      <div className="mx-auto w-full max-w-[440px] px-4 py-[60px]">
        <Skeleton className="h-[268px] w-full rounded-xl" />
      </div>
    );
  }

  const { buyer } = draft;
  const total = draft.unitPrice * draft.quantity;
  const methodLabel = PAYMENT_METHODS.find((m) => m.id === draft.paymentMethod)?.label;

  async function pay() {
    if (!draft || !buyer) return;
    setSubmitting(true);
    try {
      const ticket = await createTicket(draft.eventId, {
        quantity: draft.quantity,
        tier: draft.tier,
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        buyerPhone: buyer.phone,
        note: buyer.note.trim() || null,
      });
      updateDraft({ ticket });
      router.push("/checkout/success");
    } catch (err) {
      const message = errorMessage(err);
      toast.error(message);
      setError(message);
      setConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <BookingHeader title="Төлбөр төлөх" backHref="/checkout" />
      <div className="mx-auto flex w-full max-w-[440px] flex-col gap-4 px-4 py-8 md:py-[60px]">
        {error ? (
          <BookingError message={error} eventId={draft.eventId} />
        ) : (
          <div className="bg-surface flex flex-col gap-4 rounded-xl p-6">
            <div className="flex items-center gap-2 py-3">
              <span className="flex-1 text-sm leading-5 font-light">Нийт төлөх дүн</span>
              <span className="text-xl leading-5 font-bold">{formatPrice(total)}</span>
            </div>
            <PaymentMethods
              value={draft.paymentMethod}
              onChange={(id) => updateDraft({ paymentMethod: id })}
            />
            {draft.paymentMethod && (
              <Button className="mt-2 h-9 w-full rounded-md" onClick={() => setConfirmOpen(true)}>
                Төлбөр төлөх
              </Button>
            )}
            <p className="text-muted-foreground text-center text-xs">
              Туршилтын систем: бодит төлбөр хийгдэхгүй.
            </p>
          </div>
        )}
      </div>

      <Dialog open={confirmOpen} onOpenChange={(open) => !submitting && setConfirmOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Төлбөр баталгаажуулах</DialogTitle>
            <DialogDescription>
              {draft.eventTitle} — {TIER_LABEL[draft.tier]} тасалбар x {draft.quantity}
            </DialogDescription>
          </DialogHeader>
          <dl className="grid grid-cols-2 gap-y-2 text-sm">
            <dt className="text-muted-foreground">Захиалагч</dt>
            <dd className="text-right">{buyer.name}</dd>
            <dt className="text-muted-foreground">Төлбөрийн хэрэгсэл</dt>
            <dd className="text-right">{methodLabel}</dd>
            <dt className="text-muted-foreground">Нийт дүн</dt>
            <dd className="text-right font-bold">{formatPrice(total)}</dd>
          </dl>
          <p className="text-muted-foreground text-xs">
            Энэ бол загвар төлбөр — ямар нэг мөнгө шилжихгүй.
          </p>
          <DialogFooter>
            <Button variant="outline" disabled={submitting} onClick={() => setConfirmOpen(false)}>
              Болих
            </Button>
            <Button disabled={submitting} onClick={pay}>
              {submitting ? "Түр хүлээнэ үү..." : "Баталгаажуулах"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
