"use client";

// Booking draft: what the customer picked on /events/[id]/book, carried through
// /checkout → /checkout/payment → /checkout/success. Stored in localStorage so a
// refresh doesn't lose it.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Ticket, Tier } from "@/lib/types";

export type BookingDraft = {
  eventId: number;
  eventTitle: string;
  tier: Tier;
  quantity: number;
  unitPrice: number;
  buyer?: { name: string; email: string; phone: string; note: string };
  paymentMethod?: string;
  /** Set after POST /events/:id/tickets succeeds. */
  ticket?: Ticket;
};

type BookingState = {
  draft: BookingDraft | null;
  ready: boolean;
  setDraft: (draft: BookingDraft | null) => void;
  updateDraft: (patch: Partial<BookingDraft>) => void;
};

const KEY = "tb.booking";
const BookingContext = createContext<BookingState | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [draft, setDraftState] = useState<BookingDraft | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
      if (raw) setDraftState(JSON.parse(raw));
    } catch {
      /* ignore broken storage */
    }
    setReady(true);
  }, []);

  const setDraft = useCallback((next: BookingDraft | null) => {
    setDraftState(next);
    if (next) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  }, []);

  const updateDraft = useCallback((patch: Partial<BookingDraft>) => {
    setDraftState((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...patch };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ draft, ready, setDraft, updateDraft }),
    [draft, ready, setDraft, updateDraft],
  );
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used inside <BookingProvider>");
  return ctx;
}
