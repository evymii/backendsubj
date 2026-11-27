"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Event, Tier } from "@/lib/types";
import { formatDate, formatTime } from "@/lib/format";
import { TIER_ORDER, remaining, tierPrice, unitPrice } from "@/lib/pricing";
import { useBooking } from "@/lib/booking";
import { Button } from "@/components/ui/button";
import { TierStepper } from "@/components/booking/tier-stepper";
import { OrderSummary } from "@/components/booking/order-summary";

const MAX_PER_ORDER = 5;

/** Cart card (design 297:6598): one tier per order, quantity 1–5. */
export function TicketPicker({ event }: { event: Event }) {
  const router = useRouter();
  const { setDraft } = useBooking();
  const [tier, setTier] = useState<Tier | null>(null);
  const [quantity, setQuantity] = useState(0);

  function change(next: Tier, value: number) {
    setQuantity(value);
    setTier(value > 0 ? next : null);
  }

  function checkout() {
    if (!tier) return;
    // A new draft replaces any older booking (also clears an old `ticket`).
    setDraft({
      eventId: event.id,
      eventTitle: event.title,
      tier,
      quantity,
      unitPrice: unitPrice(event, tier),
    });
    router.push("/checkout");
  }

  return (
    <div className="bg-surface flex w-full flex-col rounded-xl">
      <div className="flex flex-col gap-2 p-6">
        <p className="text-sm leading-5 font-light opacity-50">Тоглолтын өдөр, цаг</p>
        <p className="text-lg leading-7 font-light">
          {formatDate(event.startsAt)} {formatTime(event.startsAt)}
        </p>
      </div>

      <div className="border-input border-b border-dashed">
        {TIER_ORDER.map((t) => {
          const left = remaining(event, t);
          return (
            <TierStepper
              key={t}
              tier={t}
              price={unitPrice(event, t)}
              originalPrice={tierPrice(event, t)}
              left={left}
              quantity={tier === t ? quantity : 0}
              max={Math.min(MAX_PER_ORDER, left)}
              locked={tier !== null && tier !== t}
              onChange={(value) => change(t, value)}
            />
          );
        })}
      </div>

      <OrderSummary
        tier={tier}
        quantity={quantity}
        unitPrice={tier ? unitPrice(event, tier) : 0}
        className="px-6 pt-6"
      />

      <div className="p-6">
        <Button className="h-9 w-full rounded-md" disabled={!tier} onClick={checkout}>
          Тасалбар авах
        </Button>
      </div>
    </div>
  );
}
