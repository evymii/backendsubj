import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  pages: number;
  /** Builds the href for a page (keeps the other query params). */
  hrefFor: (page: number) => string;
  className?: string;
};

/** Numbered pagination with ellipsis: 1 … 4 5 6 … 10 */
function pageList(page: number, pages: number) {
  const list: (number | "…")[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) list.push(p);
    else if (list[list.length - 1] !== "…") list.push("…");
  }
  return list;
}

export function PaginationBar({ page, pages, hrefFor, className }: Props) {
  if (pages <= 1) return null;
  const item =
    "flex h-9 min-w-9 items-center justify-center rounded-md px-3 text-sm transition-colors hover:bg-accent";

  return (
    <nav
      aria-label="Хуудаслалт"
      className={cn("flex items-center justify-center gap-1", className)}
    >
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className={cn(item, "gap-1")}>
          <ChevronLeft className="size-4" /> Өмнөх
        </Link>
      ) : (
        <span className={cn(item, "gap-1 opacity-40 hover:bg-transparent")}>
          <ChevronLeft className="size-4" /> Өмнөх
        </span>
      )}
      {pageList(page, pages).map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="text-muted-foreground px-2">
            …
          </span>
        ) : (
          <Link
            key={p}
            href={hrefFor(p)}
            aria-current={p === page ? "page" : undefined}
            className={cn(item, p === page && "border-input bg-background border")}
          >
            {p}
          </Link>
        ),
      )}
      {page < pages ? (
        <Link href={hrefFor(page + 1)} className={cn(item, "gap-1")}>
          Дараах <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className={cn(item, "gap-1 opacity-40 hover:bg-transparent")}>
          Дараах <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
