// Shapes returned by the bd/ API (same field names as prisma/schema.prisma).

export type Venue = {
  id: number;
  name: string;
  createdAt: string;
  _count?: { events: number };
};

export type Organizer = {
  id: number;
  name: string;
  foundedYear: number | null;
  createdAt: string;
  _count?: { events: number };
};

export type Event = {
  id: number;
  title: string;
  year: number;
  durationMin: number;
  description: string | null;
  isOpen: boolean;
  venueId: number;
  organizerId: number | null;
  createdAt: string;
  venue: Venue;
  organizer: Organizer | null;
};

/** GET /events/:id also returns the ticket count and stats. */
export type EventDetail = Event & {
  _count: { tickets: number };
  stats: { ticketCount: number; totalQuantity: number; avgQuantity: number };
};

/** Body for POST /events (PATCH sends a Partial of it). */
export type EventInput = {
  title: string;
  year: number;
  durationMin: number;
  description: string | null;
  isOpen: boolean;
  venueId: number;
  organizerId: number | null;
};

export type Ticket = {
  id: number;
  quantity: number;
  note: string | null;
  buyerName: string;
  eventId: number;
  createdAt: string;
};

export type PaginationMeta = { page: number; limit: number; total: number; pages: number };
export type Paginated<T> = { data: T[]; meta: PaginationMeta };

export type ApiErrorBody = { message: string; field?: string };
