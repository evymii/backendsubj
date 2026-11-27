"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

/** Header search (design 297:7273) → /search?q= */
export function SiteSearch({ className }: { className?: string }) {
  const router = useRouter();
  const params = useSearchParams();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/events");
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      className={cn(
        "border-input bg-background focus-within:ring-ring/50 flex h-9 items-center rounded-md border px-6 focus-within:ring-2",
        className,
      )}
    >
      <input
        key={params.get("q") ?? ""}
        name="q"
        defaultValue={params.get("q") ?? ""}
        placeholder="Хайлт"
        aria-label="Хайлт"
        className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm leading-5 outline-none"
      />
      <button type="submit" aria-label="Хайх" className="text-foreground">
        <Search className="size-4" />
      </button>
    </form>
  );
}
