import { prisma } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { parseEnumParam } from '../utils/query.js';

// ?sort=quantity&order=asc (анхдагч: createdAt desc)
function parseSort(query) {
  const sort = parseEnumParam(query, 'sort', ['quantity', 'createdAt'], 'createdAt');
  const order = parseEnumParam(query, 'order', ['asc', 'desc'], 'desc');
  return [{ [sort]: order }, { id: order }];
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
  // Борлуулалт хаагдсан арга хэмжээнд тасалбар авах боломжгүй
  if (!event.isOpen) throw new HttpError(409, 'Тасалбарын борлуулалт хаагдсан');

  // Ижил buyerName дахин авбал @@unique → P2002 → 409 (errorHandler)
  const ticket = await prisma.ticket.create({
    data: { ...req.body, eventId: event.id },
  });
  res.status(201).json(ticket);
}

// PATCH /tickets/:id — байхгүй id → P2025 → 404
export async function updateTicket(req, res) {
  const ticket = await prisma.ticket.update({ where: { id: req.id }, data: req.body });
  res.json(ticket);
}

// DELETE /tickets/:id — байхгүй id → P2025 → 404
export async function deleteTicket(req, res) {
  await prisma.ticket.delete({ where: { id: req.id } });
  res.status(204).end();
}
