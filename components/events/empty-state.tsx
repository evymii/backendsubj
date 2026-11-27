import { SearchX } from "lucide-react";

/** Empty result (styled after the "Search Result" frame 297:7288). */
export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="flex w-full flex-col items-center gap-3 py-24 text-center">
      <SearchX className="text-muted-foreground size-10" />
      <p className="text-xl">{title}</p>
      {description && <p className="text-muted-foreground text-sm">{description}</p>}
    </div>
  );
}
