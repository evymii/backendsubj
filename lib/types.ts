export type Tier = "VIP" | "REGULAR" | "STANDING";
export type TicketStatus = "PAID" | "REFUND_REQUESTED" | "REFUNDED" | "REFUND_REJECTED";

export type Venue = {
  id: number;
  name: string;
  address: string | null;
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

export type Sold = Record<Tier, number> & { total: number };

export type Event = {
  id: number;
  title: string;
  year: number;
  durationMin: number;
  description: string | null;
  isOpen: boolean;
  isFeatured: boolean;
  startsAt: string | null;
  imageUrl: string | null;
  specialGuests: string | null;
  discountPercent: number;
  vipPrice: number;
  vipCapacity: number;
  regularPrice: number;
  regularCapacity: number;
  standingPrice: number;
  standingCapacity: number;
  venueId: number;
  organizerId: number | null;
  createdAt: string;
  venue: Venue;
  organizer: Organizer | null;
  sold?: Sold;
};

export type EventDetail = Event & {
  sold: Sold;
  _count: { tickets: number };
  stats: { sold: Sold; revenue: number; avgQuantity: number };
};

/** Body for POST /events (PATCH sends a Partial of it). */
export type EventInput = Omit<Event, "id" | "createdAt" | "venue" | "organizer" | "sold">;

export type Ticket = {
  id: number;
  quantity: number;
  note: string | null;
  buyerName: string;
  buyerEmail: string | null;
  buyerPhone: string | null;
  tier: Tier;
  unitPrice: number;
  status: TicketStatus;
  refundBank: string | null;
  refundAccount: string | null;
  eventId: number;
  createdAt: string;
};

export type TicketWithEvent = Ticket & {
  event: Pick<Event, "id" | "title" | "startsAt" | "imageUrl"> & { venue: Venue };
};

export type PaginationMeta = { page: number; limit: number; total: number; pages: number };
export type Paginated<T> = { data: T[]; meta: PaginationMeta };

export type ApiErrorBody = { message: string; field?: string };
