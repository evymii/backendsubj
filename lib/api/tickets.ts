import { request } from "./client";
import type { Paginated, Ticket, TicketStatus, TicketWithEvent, Tier } from "@/lib/types";

export type TicketCreateInput = {
  quantity: number;
  tier: Tier;
  buyerName: string;
  buyerEmail?: string | null;
  buyerPhone?: string | null;
  note?: string | null;
};

export type TicketUpdateInput = Partial<{
  quantity: number;
  note: string | null;
  status: TicketStatus;
  refundBank: string | null;
  refundAccount: string | null;
  buyerEmail: string | null;
  buyerPhone: string | null;
}>;

export const listTickets = (
  query: {
    buyerEmail?: string;
    status?: TicketStatus | "";
    eventId?: number;
    page?: number | string;
    limit?: number;
    sort?: string;
    order?: string;
  } = {},
) => request<Paginated<TicketWithEvent>>("/tickets", { query });

export const createTicket = (eventId: number, body: TicketCreateInput) =>
  request<Ticket>(`/events/${eventId}/tickets`, { method: "POST", body });

export const updateTicket = (id: number, body: TicketUpdateInput) =>
  request<Ticket>(`/tickets/${id}`, { method: "PATCH", body });

export const deleteTicket = (id: number) => request<void>(`/tickets/${id}`, { method: "DELETE" });
