import { request } from "./client";
import type { Event, Organizer, Paginated } from "@/lib/types";

export type OrganizerInput = { name: string; foundedYear: number | null };

export const listOrganizers = (query: { page?: number | string; limit?: number } = {}) =>
  request<Paginated<Organizer>>("/organizers", { query });

export const getOrganizer = (id: number) => request<Organizer>(`/organizers/${id}`);

export const createOrganizer = (body: OrganizerInput) =>
  request<Organizer>("/organizers", { method: "POST", body });

export const updateOrganizer = (id: number, body: Partial<OrganizerInput>) =>
  request<Organizer>(`/organizers/${id}`, { method: "PATCH", body });

export const deleteOrganizer = (id: number) =>
  request<void>(`/organizers/${id}`, { method: "DELETE" });

export const listOrganizerEvents = (
  id: number,
  query: { page?: number; limit?: number; sort?: string; order?: string } = {},
) => request<Paginated<Event>>(`/organizers/${id}/events`, { query });
