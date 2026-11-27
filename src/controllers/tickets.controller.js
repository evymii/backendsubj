import { prisma } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { parseIntParam, parseEnumParam, parseStringParam } from '../utils/query.js';
import { tierCapacity, unitPrice } from '../utils/pricing.js';
import { STATUS_VALUES } from '../utils/rules.js';

// ?sort=quantity&order=asc (анхдагч: createdAt desc)
function parseSort(query) {
  const sort = parseEnumParam(query, 'sort', ['quantity', 'createdAt'], 'createdAt');
  const order = parseEnumParam(query, 'order', ['asc', 'desc'], 'desc');
  return [{ [sort]: order }, { id: order }];
}

// Тухайн төрлийн (tier) зарагдсан тоо. Буцаагдсан тасалбарыг тооцохгүй.
async function soldOfTier(eventId, tier, exceptTicketId) {
  const where = { eventId, tier, status: { not: 'REFUNDED' } };
  if (exceptTicketId) where.id = { not: exceptTicketId };
  const result = await prisma.ticket.aggregate({ where, _sum: { quantity: true } });
  return result._sum.quantity || 0;
}

// GET /tickets — захиалгын түүх, буцаалтын хүсэлтийн хуудсанд (нэмэлт endpoint)
export async function listTickets(req, res) {
  const { page, limit, skip, take } = parsePagination(req.query);
  const where = {};

  const buyerEmail = parseStringParam(req.query, 'buyerEmail');
  if (buyerEmail) where.buyerEmail = { equals: buyerEmail, mode: 'insensitive' };

  const status = parseEnumParam(req.query, 'status', STATUS_VALUES);
  if (status) where.status = status;

  const eventId = parseIntParam(req.query, 'eventId');
  if (eventId !== undefined) where.eventId = eventId;

  const orderBy = parseSort(req.query);
  const include = {
    event: {
      select: { id: true, title: true, startsAt: true, imageUrl: true, venue: true },
    },
  };
  const [data, total] = await prisma.$transaction([
    prisma.ticket.findMany({ where, orderBy, skip, take, include }),
    prisma.ticket.count({ where }),
  ]);
  res.json({ data, meta: buildMeta(page, limit, total) });
}

// GET /events/:id/tickets
export async function listEventTickets(req, res) {
  const event = await prisma.event.findUnique({ where: { id: req.id } });
  if (!event) throw new HttpError(404, 'Арга хэмжээ олдсонгүй');

  const { page, limit, skip, take } = parsePagination(req.query);
  const orderBy = parseSort(req.query);
  const where = { eventId: req.id };
  const [data, total] = await prisma.$transaction([
    prisma.ticket.findMany({ where, orderBy, skip, take }),
    prisma.ticket.count({ where }),
  ]);
  res.json({ data, meta: buildMeta(page, limit, total) });
}

// POST /events/:id/tickets
export async function createTicket(req, res) {
  const event = await prisma.event.findUnique({ where: { id: req.id } });
  if (!event) throw new HttpError(404, 'Арга хэмжээ олдсонгүй');
  if (!event.isOpen) throw new HttpError(409, 'Тасалбарын борлуулалт хаагдсан');

  const { tier, quantity } = req.body;
  const sold = await soldOfTier(event.id, tier, null);
  if (sold + quantity > tierCapacity(event, tier)) {
    throw new HttpError(409, 'Үлдэгдэл хүрэлцэхгүй', 'quantity');
  }

  // Ижил buyerName дахин авбал @@unique → P2002 → 409 (errorHandler)
  const ticket = await prisma.ticket.create({
    data: { ...req.body, eventId: event.id, unitPrice: unitPrice(event, tier) },
  });
  res.status(201).json(ticket);
}

// PATCH /tickets/:id
export async function updateTicket(req, res) {
  const ticket = await prisma.ticket.findUnique({
    where: { id: req.id },
    include: { event: true },
  });
  if (!ticket) throw new HttpError(404, 'Тасалбар олдсонгүй');

  const body = req.body;

  // Буцаалтын хүсэлт илгээхэд банк, дансны дугаар заавал
  if (body.status === 'REFUND_REQUESTED') {
    if (!body.refundBank) {
      throw new HttpError(400, 'Буцаалтын хүсэлтэд refundBank заавал шаардлагатай', 'refundBank');
    }
    if (!body.refundAccount) {
      throw new HttpError(
        400,
        'Буцаалтын хүсэлтэд refundAccount заавал шаардлагатай',
        'refundAccount',
      );
    }
  }

  // Тоо ширхэгийг нэмэхэд үлдэгдэл хүрэлцэх ёстой (энэ endpoint-д 409 байхгүй тул 400)
  if (body.quantity !== undefined && body.quantity > ticket.quantity) {
    const others = await soldOfTier(ticket.eventId, ticket.tier, ticket.id);
    if (others + body.quantity > tierCapacity(ticket.event, ticket.tier)) {
      throw new HttpError(400, 'Үлдэгдэл хүрэлцэхгүй', 'quantity');
    }
  }

  const updated = await prisma.ticket.update({ where: { id: req.id }, data: body });
  res.json(updated);
}

// DELETE /tickets/:id — байхгүй бол P2025 → 404
export async function deleteTicket(req, res) {
  await prisma.ticket.delete({ where: { id: req.id } });
  res.status(204).end();
}
