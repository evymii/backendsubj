import { Minus, Plus } from "lucide-react";
import type { Tier } from "@/lib/types";
import { formatPrice } from "@/lib/format";
import { TIER_COLOR, TIER_LABEL } from "@/lib/pricing";
import { cn } from "@/lib/utils";

type Props = {
  tier: Tier;
  /** Discounted price of one ticket. */
  price: number;
  /** Price before the discount (shown struck through when different). */
  originalPrice: number;
  /** Tickets still available for this tier. */
  left: number;
  quantity: number;
  /** Highest quantity allowed (min of 5 and `left`). */
  max: number;
  /** true when another tier is already chosen (one tier per order). */
  locked: boolean;
  onChange: (quantity: number) => void;
};

const stepButton =
  "border-input flex size-10 shrink-0 items-center justify-center rounded-md border bg-[#1f1f1f] transition-colors hover:bg-[#27272a] disabled:pointer-events-none disabled:opacity-40";

/** One tier row with −/+ buttons (design 297:6603). */
export function TierStepper(props: Props) {
  const { tier, price, originalPrice, left, quantity, max, locked, onChange } = props;
  const atLimit = quantity > 0 && quantity === max;

  return (
    <div className={cn("border-input border-t border-dashed px-6 py-4", locked && "opacity-50")}>
      <div className="flex items-center gap-2">
        <span className={cn("size-3 shrink-0 rounded-full", TIER_COLOR[tier].bg)} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className={cn("text-xs leading-5", TIER_COLOR[tier].text)}>
            {TIER_LABEL[tier]} тасалбар ({left})
          </span>
          <span className="flex items-baseline gap-2 text-base leading-5">
            {formatPrice(price)}
            {originalPrice !== price && (
              <span className="text-muted-foreground text-xs line-through">
                {formatPrice(originalPrice)}
              </span>
            )}
          </span>
        </div>
        <button
          type="button"
          aria-label={`${TIER_LABEL[tier]} хасах`}
          className={stepButton}
          disabled={locked || quantity === 0}
          onClick={() => onChange(quantity - 1)}
        >
          <Minus className="size-4" />
        </button>
        <span className="w-8 text-center text-sm leading-5 font-semibold" aria-live="polite">
          {quantity}
        </span>
        <button
          type="button"
          aria-label={`${TIER_LABEL[tier]} нэмэх`}
          className={stepButton}
          disabled={locked || quantity >= max}
          onClick={() => onChange(quantity + 1)}
        >
          <Plus className="size-4" />
        </button>
      </div>
      {left === 0 && <p className="text-destructive mt-2 text-xs">Энэ төрлийн тасалбар дууссан.</p>}
      {atLimit && (
        <p className="text-destructive mt-2 text-xs">
          {max === left
            ? `Үлдсэн ${left} суудлаас илүү захиалах боломжгүй.`
            : "Нэг захиалгад хамгийн ихдээ 5 тасалбар авна."}
        </p>
      )}
    </div>
  );
}
