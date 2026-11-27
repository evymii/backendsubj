import { request } from "./client";
import type { Event, EventDetail, EventInput, Paginated, Ticket } from "@/lib/types";

/** Every GET /events query parameter (values come straight from the URL). */
export type EventFilters = {
  q?: string;
  venueId?: string;
  organizerId?: string;
  hasOrganizer?: string;
  minYear?: string;
  maxYear?: string;
  isOpen?: string;
  minQuantity?: string;
  sort?: string;
  order?: string;
  page?: number | string;
  limit?: number;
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
