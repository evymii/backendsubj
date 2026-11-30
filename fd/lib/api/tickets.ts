import { request } from "./client";
import type { Ticket } from "@/lib/types";

export type TicketCreateInput = { quantity: number; buyerName: string; note?: string | null };
export type TicketUpdateInput = { quantity?: number; note?: string | null };

export const createTicket = (eventId: number, body: TicketCreateInput) =>
  request<Ticket>(`/events/${eventId}/tickets`, { method: "POST", body });

export const updateTicket = (id: number, body: TicketUpdateInput) =>
  request<Ticket>(`/tickets/${id}`, { method: "PATCH", body });

export const deleteTicket = (id: number) => request<void>(`/tickets/${id}`, { method: "DELETE" });
