"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import type { Organizer, Venue } from "@/lib/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ALL = "all";
const SORTS = [
  { value: "createdAt:desc", label: "Шинээр нэмэгдсэн" },
  { value: "title:asc", label: "Нэр (А-Я)" },
  { value: "year:desc", label: "Он (шинэ)" },
  { value: "year:asc", label: "Он (хуучин)" },
  { value: "durationMin:desc", label: "Үргэлжлэх хугацаа" },
];

/** Selected-state style shared by the filter controls (matches design Select 297:6505). */
const control =
  "h-9 rounded-md border border-input bg-[#1f1f1f] px-3 text-sm shadow-xs data-[placeholder]:text-foreground";

/**
 * List filters (design 297:6499): search, venue, organizer, year range,
 * "Зарагдаж буй" and sort. Every change is written to the URL so refresh
 * and pagination keep it.
 */
export function EventFilters({ venues, organizers }: { venues: Venue[]; organizers: Organizer[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  function update(patch: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "" || value === ALL) next.delete(key);
      else next.set(key, value);
    }
    next.delete("page"); // a new filter starts from page 1
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const sortValue = `${params.get("sort") ?? "createdAt"}:${params.get("order") ?? "desc"}`;
  const hasFilters = ["q", "venueId", "organizerId", "minYear", "maxYear", "isOpen", "sort"].some(
    (k) => params.has(k),
  );

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex w-full sm:max-w-[534px]">
        <form
          className="border-input bg-background focus-within:ring-ring/50 flex h-9 flex-1 items-center rounded-md border px-3 focus-within:ring-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
          }}
        >
          <input
            key={params.get("q") ?? ""}
            name="q"
            defaultValue={params.get("q") ?? ""}
            placeholder="Хайлт"
            aria-label="Тоглолт хайх"
            className="placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
          <button type="submit" aria-label="Хайх">
            <Search className="size-4" />
          </button>
        </form>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={params.get("venueId") ?? ALL} onValueChange={(v) => update({ venueId: v })}>
          <SelectTrigger className={cn(control, "w-[180px]")} aria-label="Байршил">
            <SelectValue placeholder="Байршил" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Бүх байршил</SelectItem>
            {venues.map((v) => (
              <SelectItem key={v.id} value={String(v.id)}>
                {v.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={params.get("organizerId") ?? ALL}
          onValueChange={(v) => update({ organizerId: v })}
        >
          <SelectTrigger className={cn(control, "w-[180px]")} aria-label="Уран бүтээлч">
            <SelectValue placeholder="Уран бүтээлч" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Бүх уран бүтээлч</SelectItem>
            {organizers.map((o) => (
              <SelectItem key={o.id} value={String(o.id)}>
                {o.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className={cn(control, "flex items-center gap-1 px-2")}>
          <Input
            key={`min${params.get("minYear")}`}
            type="number"
            placeholder="Он-оос"
            aria-label="Хамгийн бага он"
            defaultValue={params.get("minYear") ?? ""}
            onBlur={(e) =>
              e.target.value !== (params.get("minYear") ?? "") &&
              update({ minYear: e.target.value })
            }
            className="h-7 w-[72px] border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
          <span className="text-muted-foreground">–</span>
          <Input
            key={`max${params.get("maxYear")}`}
            type="number"
            placeholder="Он хүртэл"
            aria-label="Хамгийн их он"
            defaultValue={params.get("maxYear") ?? ""}
            onBlur={(e) =>
              e.target.value !== (params.get("maxYear") ?? "") &&
              update({ maxYear: e.target.value })
            }
            className="h-7 w-[80px] border-0 bg-transparent px-1 shadow-none focus-visible:ring-0 dark:bg-transparent"
          />
        </div>

        <Label className={cn(control, "flex cursor-pointer items-center gap-2 font-normal")}>
          <Switch
            checked={params.get("isOpen") === "true"}
            onCheckedChange={(on) => update({ isOpen: on ? "true" : null })}
          />
          Зарагдаж буй
        </Label>

        <Select
          value={sortValue}
          onValueChange={(v) => {
            const [sort, order] = v.split(":");
            update({ sort, order });
          }}
        >
          <SelectTrigger className={cn(control, "w-[190px]")} aria-label="Эрэмбэлэх">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" className="h-9 font-light" onClick={() => router.push(pathname)}>
            <X className="size-4" /> Цэвэрлэх
          </Button>
        )}
      </div>
    </div>
  );
}
