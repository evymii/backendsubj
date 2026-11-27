import type { Tier } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { TIER_COLOR, TIER_LABEL } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type Props = {
  /** null while nothing is chosen yet. */
  tier: Tier | null;
  quantity: number;
  unitPrice: number;
  className?: string;
};

/** Price lines + "Нийт төлөх дүн" (design 297:6630 / 297:6765). */
export function OrderSummary({ tier, quantity, unitPrice, className }: Props) {
  const total = tier ? unitPrice * quantity : 0;

  return (
    <div className={cn("flex flex-col gap-4 text-sm leading-5", className)}>
      {tier ? (
        <div className="flex items-center gap-2">
          <span className={cn("size-3 shrink-0 rounded-full", TIER_COLOR[tier].bg)} />
          <span className="text-muted-foreground flex-1 font-light">
            {TIER_LABEL[tier]} тасалбар
          </span>
          <span className="text-muted-foreground whitespace-nowrap">
            {formatPrice(unitPrice)} x {quantity}
          </span>
          <span className="whitespace-nowrap">{formatPrice(total)}</span>
        </div>
      ) : (
        <p className="text-muted-foreground font-light">Тасалбараа сонгоно уу.</p>
      )}
      <div className="flex items-center gap-2">
        <span className="text-muted-foreground flex-1 font-light">Нийт төлөх дүн:</span>
        <span className="text-xl leading-5 font-bold">{formatPrice(total)}</span>
      </div>
    </div>
  );
}
