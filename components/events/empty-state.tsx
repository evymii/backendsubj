import { HeartCrack } from "lucide-react";

/** Empty result (design 297:7288): broken heart in a round tile + message. */
export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-4 py-24 text-center">
      <span className="bg-surface flex size-[100px] items-center justify-center rounded-full">
        <HeartCrack className="size-10" strokeWidth={1.5} />
      </span>
      <p className="text-muted-foreground text-xl leading-7">{title}</p>
      {description && <p className="text-muted-foreground text-sm">{description}</p>}
    </div>
  );
}
