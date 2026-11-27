import type { Event } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { TIER_COLOR, TIER_LABEL, TIER_ORDER, remaining, tierPrice, unitPrice } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/** Read-only tier rows on the detail page (design 297:6565): dot, name (left), price. */
export function TierList({ event }: { event: Event }) {
  return (
    <ul className="flex w-full flex-col gap-1.5">
      {TIER_ORDER.map((tier) => {
        const left = remaining(event, tier);
        return (
          <li
            key={tier}
            className={cn(
              "border-input bg-background flex items-center gap-2 rounded-md border border-dashed px-6 py-4",
              left === 0 && "opacity-50",
            )}
          >
            <span className={cn("size-3 shrink-0 rounded-full", TIER_COLOR[tier].bg)} />
            <span className={cn("flex-1 text-xs leading-5 font-bold", TIER_COLOR[tier].text)}>
              {TIER_LABEL[tier]} тасалбар {left === 0 ? "(дууссан)" : `(${left})`}
            </span>
            <span className="flex items-baseline gap-2 whitespace-nowrap">
              {event.discountPercent > 0 && (
                <span className="text-muted-foreground text-xs line-through">
                  {formatPrice(tierPrice(event, tier))}
                </span>
              )}
              <span className="text-base leading-5">{formatPrice(unitPrice(event, tier))}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
