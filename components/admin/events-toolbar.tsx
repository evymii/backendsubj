"use client";

import { useRef, useState } from "react";
import { CalendarDays, Check, CirclePlus, X } from "lucide-react";
import type { Organizer } from "@/lib/types";
import { toDateParam } from "@/lib/format";
import { useUrlParams } from "./use-url-params";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const box = "bg-background border-input flex h-9 items-center rounded-md border text-sm";

/**
 * Search + "Уран бүтээлч" filter + "Цэвэрлэх" + date picker (design 297:9422).
 * Every value is kept in the URL (?q, ?organizerId, ?date).
 */
export function EventsToolbar({ organizers }: { organizers: Organizer[] }) {
  const { params, update, clear } = useUrlParams();
  const [orgOpen, setOrgOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const organizerId = params.get("organizerId");
  const selected = organizers.find((o) => String(o.id) === organizerId);
  const date = params.get("date");
  const hasFilters = ["q", "organizerId", "date"].some((k) => params.has(k));

  // Wait until the user stops typing before changing the URL.
  function search(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => update({ q: value.trim() }), 400);
  }

  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div className="flex items-center gap-2">
        <input
          ref={searchRef}
          defaultValue={params.get("q") ?? ""}
          onChange={(e) => search(e.target.value)}
          placeholder="Тасалбар хайх"
          aria-label="Тасалбар хайх"
          className={cn(
            box,
            "placeholder:text-muted-foreground focus-visible:ring-ring/50 w-[251px] px-3 outline-none focus-visible:ring-3",
          )}
        />

        <Popover open={orgOpen} onOpenChange={setOrgOpen}>
          <PopoverTrigger asChild>
            <button
              type="button"
              className={cn(box, "gap-2 border-dashed px-4 font-medium shadow-xs")}
            >
              <CirclePlus className="size-4" />
              Уран бүтээлч
              {selected && (
                <>
                  <span className="bg-input h-4 w-px" />
                  <span className="bg-secondary rounded-sm px-1 py-0.5 text-xs font-normal">
                    {selected.name}
                  </span>
                </>
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-56 p-1">
            {organizers.map((o) => {
              const active = String(o.id) === organizerId;
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    update({ organizerId: active ? null : String(o.id) });
                    setOrgOpen(false);
                  }}
                  className="hover:bg-accent flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm"
                >
                  <Check className={cn("size-4", !active && "invisible")} />
                  <span className="flex-1 truncate">{o.name}</span>
                  <span className="text-muted-foreground text-xs">{o._count?.events ?? ""}</span>
                </button>
              );
            })}
          </PopoverContent>
        </Popover>

        {hasFilters && (
          <Button
            variant="ghost"
            className="bg-background h-9 gap-2 px-4"
            onClick={() => {
              if (searchRef.current) searchRef.current.value = "";
              clear();
            }}
          >
            Цэвэрлэх <X className="size-4" />
          </Button>
        )}
      </div>

      <Popover open={dateOpen} onOpenChange={setDateOpen}>
        <PopoverTrigger asChild>
          <button type="button" className={cn(box, "w-[240px] justify-between px-4")}>
            <span className={cn(!date && "text-muted-foreground")}>
              {date ? date.replaceAll("-", ".") : "Өдөр сонгох"}
            </span>
            <CalendarDays className="text-muted-foreground size-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto p-0">
          <Calendar
            mode="single"
            selected={date ? new Date(`${date}T00:00:00`) : undefined}
            defaultMonth={date ? new Date(`${date}T00:00:00`) : undefined}
            onSelect={(d) => {
              update({ date: d ? toDateParam(d) : null });
              setDateOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
