import { request } from "./client";
import type { Event, EventDetail, EventInput, Paginated, Ticket } from "@/lib/types";

export type EventFilters = {
  q?: string;
  venueId?: number | string;
  organizerId?: number | string;
  hasOrganizer?: boolean | string;
  minYear?: number | string;
  maxYear?: number | string;
  isOpen?: boolean | string;
  isFeatured?: boolean | string;
  date?: string;
  minQuantity?: number | string;
  sort?: "title" | "year" | "durationMin" | "createdAt" | "startsAt" | string;
  order?: "asc" | "desc" | string;
  page?: number | string;
  limit?: number | string;
};

export const listEvents = (query: EventFilters = {}) =>
  request<Paginated<Event>>("/events", { query });

export const getEvent = (id: number | string) => request<EventDetail>(`/events/${id}`);

export const createEvent = (body: EventInput) =>
  request<Event>("/events", { method: "POST", body });

export const updateEvent = (id: number, body: Partial<EventInput>) =>
  request<Event>(`/events/${id}`, { method: "PATCH", body });

export const deleteEvent = (id: number) => request<void>(`/events/${id}`, { method: "DELETE" });

export const listEventTickets = (
  id: number | string,
  query: { page?: number | string; limit?: number; sort?: string; order?: string } = {},
) => request<Paginated<Ticket>>(`/events/${id}/tickets`, { query });
