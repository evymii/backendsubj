import { request } from "./client";
import type { Event, Paginated, Venue } from "@/lib/types";

export type VenueInput = { name: string; address: string | null };

export const listVenues = (query: { page?: number | string; limit?: number } = {}) =>
  request<Paginated<Venue>>("/venues", { query });

export const getVenue = (id: number) => request<Venue>(`/venues/${id}`);

export const createVenue = (body: VenueInput) =>
  request<Venue>("/venues", { method: "POST", body });

export const updateVenue = (id: number, body: Partial<VenueInput>) =>
  request<Venue>(`/venues/${id}`, { method: "PATCH", body });

export const deleteVenue = (id: number) => request<void>(`/venues/${id}`, { method: "DELETE" });

export const listVenueEvents = (
  id: number,
  query: { page?: number; limit?: number; sort?: string; order?: string } = {},
) => request<Paginated<Event>>(`/venues/${id}/events`, { query });
