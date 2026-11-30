import { prisma } from "../db.js";
import { HttpError } from "../utils/HttpError.js";
import { queryEnum, getPagination, pageMeta } from "../utils/query.js";

export async function listForEvent(req, res) {
  const event = await prisma.event.findUnique({ where: { id: req.id } });
  if (!event) throw new HttpError(404, "Event not found");

  const { page, limit, skip } = getPagination(req.query);
  const sort = queryEnum(req.query, "sort", ["quantity", "createdAt"]) ?? "createdAt";
  const order = queryEnum(req.query, "order", ["asc", "desc"]) ?? "desc";
  const where = { eventId: req.id };

  const [tickets, total] = await prisma.$transaction([
    prisma.ticket.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ [sort]: order }, { id: order }],
    }),
    prisma.ticket.count({ where }),
  ]);
  res.json({ data: tickets, meta: pageMeta(page, limit, total) });
}

export async function create(req, res) {
  const event = await prisma.event.findUnique({ where: { id: req.id } });
  if (!event) throw new HttpError(404, "Event not found");
  if (!event.isOpen) throw new HttpError(409, "Ticket sales are closed");

  const ticket = await prisma.ticket.create({
    data: { ...req.body, eventId: event.id },
  });
  res.status(201).json(ticket);
}

export async function update(req, res) {
  const ticket = await prisma.ticket.update({ where: { id: req.id }, data: req.body });
  res.json(ticket);
}

// PUT: replace the whole record. A note left out of the body goes back to null.
export async function replace(req, res) {
  const ticket = await prisma.ticket.update({
    where: { id: req.id },
    data: { note: null, ...req.body },
  });
  res.json(ticket);
}

export async function remove(req, res) {
  await prisma.ticket.delete({ where: { id: req.id } });
  res.status(204).end();
}
