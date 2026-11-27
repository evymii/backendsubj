import Image from "next/image";
import { TIER_COLOR, TIER_LABEL, TIER_ORDER } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/** Concert hall plan (design 297:6643) with a small tier color legend. */
export function StagePlan({ className }: { className?: string }) {
  return (
    <figure className={cn("flex w-full flex-col gap-4", className)}>
      <Image
        src="/images/stage-plan.svg"
        alt="Тайзны зураглал"
        width={602}
        height={504}
        className="h-auto w-full rounded-md"
        priority
      />
      <figcaption className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 text-xs">
        {TIER_ORDER.map((tier) => (
          <span key={tier} className="flex items-center gap-2">
            <span className={cn("size-3 rounded-full", TIER_COLOR[tier].bg)} />
            {TIER_LABEL[tier]}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
