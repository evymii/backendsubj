"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useUrlParams } from "./use-url-params";
import { cn } from "@/lib/utils";

/** 1 … 4 5 6 … 10 */
function pageList(page: number, pages: number) {
  const list: (number | "…")[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 2) list.push(p);
    else if (list[list.length - 1] !== "…") list.push("…");
  }
  return list;
}

const box =
  "bg-background flex size-10 items-center justify-center rounded-md border text-base transition-colors hover:bg-secondary";

/** Square page buttons (design 297:9696); the page lives in ?page=. */
export function AdminPagination({ page, pages }: { page: number; pages: number }) {
  const { hrefWith } = useUrlParams();
  if (pages <= 1) return null;

  const href = (p: number) => hrefWith({ page: p === 1 ? null : String(p) });

  return (
    <nav aria-label="Хуудаслалт" className="mt-4 flex items-center justify-center gap-6">
      {page > 1 ? (
        <Link href={href(page - 1)} className={box} aria-label="Өмнөх хуудас" scroll={false}>
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span className={cn(box, "opacity-40")}>
          <ChevronLeft className="size-4" />
        </span>
      )}
      <div className="flex gap-0.5">
        {pageList(page, pages).map((p, i) =>
          p === "…" ? (
            <span key={`gap${i}`} className="flex size-10 items-center justify-center">
              …
            </span>
          ) : (
            <Link
              key={p}
              href={href(p)}
              scroll={false}
              aria-current={p === page ? "page" : undefined}
              className={cn(box, p === page && "border-foreground font-medium")}
            >
              {p}
            </Link>
          ),
        )}
      </div>
      {page < pages ? (
        <Link href={href(page + 1)} className={box} aria-label="Дараах хуудас" scroll={false}>
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span className={cn(box, "opacity-40")}>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
