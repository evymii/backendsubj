"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import type { Event } from "@/lib/types";
import { formatShortDate, formatTime } from "@/lib/format";

/** Home slider (design 297:6469): featured events, chevrons switch slides. */
export function EventHero({ events }: { events: Event[] }) {
  const [index, setIndex] = useState(0);
  if (events.length === 0) return null;
  const event = events[index];
  const go = (step: number) => setIndex((i) => (i + step + events.length) % events.length);

  return (
    <section className="border-input relative h-[420px] w-full overflow-hidden border-b md:h-[549px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={event.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0"
        >
          {event.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- admin-entered URL
            <img src={event.imageUrl} alt="" className="absolute inset-0 size-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0d0d0f]/80 to-[#0d0d0f]" />

          <Link
            href={`/events/${event.id}`}
            className="absolute top-[calc(50%-21.5px)] left-1/2 flex w-full -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-6 px-16 text-center"
          >
            <div className="flex flex-col items-center gap-3">
              {event.organizer && (
                <span className="rounded-2xl border border-[#fafafa]/20 px-3 py-1.5 text-base leading-none tracking-[-0.4px]">
                  {event.organizer.name}
                </span>
              )}
              <h1 className="line-clamp-2 max-w-[1100px] text-4xl leading-tight font-bold tracking-[1.44px] text-balance text-white md:text-[72px] md:leading-[1.1]">
                {event.title}
              </h1>
            </div>
            <div className="flex items-center gap-2 text-base leading-none font-bold tracking-[-0.4px] text-white">
              <Calendar className="size-4" />
              <span className="opacity-80">{formatShortDate(event.startsAt)}</span>
              <span className="opacity-80">{formatTime(event.startsAt)}</span>
            </div>
          </Link>
        </motion.div>
      </AnimatePresence>

      {events.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Өмнөх"
            className="absolute top-1/2 left-4 flex size-10 -translate-y-1/2 items-center justify-center rounded-[10px] border border-white/20 transition-colors hover:bg-white/10 md:left-10"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Дараах"
            className="absolute top-1/2 right-4 flex size-10 -translate-y-1/2 items-center justify-center rounded-[10px] border border-white/20 transition-colors hover:bg-white/10 md:right-10"
          >
            <ChevronRight className="size-4" />
          </button>
        </>
      )}
    </section>
  );
}
