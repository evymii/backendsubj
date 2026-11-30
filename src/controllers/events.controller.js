import { prisma } from "../db.js";
import { HttpError } from "../utils/HttpError.js";
import {
  queryInt,
  queryBool,
  queryEnum,
  queryText,
  getPagination,
  pageMeta,
} from "../utils/query.js";

const withRelations = { venue: true, organizer: true };

export async function findEvents(where, query) {
  const { page, limit, skip } = getPagination(query);
  const sort =
    queryEnum(query, "sort", ["title", "year", "durationMin", "createdAt"]) ?? "createdAt";
  const order = queryEnum(query, "order", ["asc", "desc"]) ?? "desc";

  const [events, total] = await prisma.$transaction([
    prisma.event.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ [sort]: order }, { id: order }],
      include: withRelations,
    }),
    prisma.event.count({ where }),
  ]);
  return { data: events, meta: pageMeta(page, limit, total) };
}

export async function list(req, res) {
  const query = req.query;
  const where = {};

  const q = queryText(query, "q");
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const venueId = queryInt(query, "venueId", 1, 2147483647);
  if (venueId !== undefined) where.venueId = venueId;

  const organizerId = queryInt(query, "organizerId", 1, 2147483647);
  if (organizerId !== undefined) where.organizerId = organizerId;

  const hasOrganizer = queryBool(query, "hasOrganizer");
  if (hasOrganizer === false) where.organizerId = null;
  if (hasOrganizer === true && organizerId === undefined) where.organizerId = { not: null };

  const minYear = queryInt(query, "minYear", 1900, 2100);
  const maxYear = queryInt(query, "maxYear", 1900, 2100);
  if (minYear !== undefined && maxYear !== undefined && minYear > maxYear) {
    throw new HttpError(400, "minYear cannot be greater than maxYear", "minYear");
  }
  if (minYear !== undefined) where.year = { ...where.year, gte: minYear };
  if (maxYear !== undefined) where.year = { ...where.year, lte: maxYear };

  const isOpen = queryBool(query, "isOpen");
  if (isOpen !== undefined) where.isOpen = isOpen;

  const minQuantity = queryInt(query, "minQuantity", 1, 5);
  if (minQuantity !== undefined) {
    const groups = await prisma.ticket.groupBy({
      by: ["eventId"],
      having: { quantity: { _avg: { gte: minQuantity } } },
    });
    where.id = { in: groups.map((g) => g.eventId) };
  }

  res.json(await findEvents(where, query));
}

export async function getOne(req, res) {
  const event = await prisma.event.findUnique({
    where: { id: req.id },
    include: { ...withRelations, _count: { select: { tickets: true } } },
  });
  if (!event) throw new HttpError(404, "Event not found");

  const result = await prisma.ticket.aggregate({
    where: { eventId: event.id },
    _sum: { quantity: true },
    _avg: { quantity: true },
  });
  const avg = result._avg.quantity ?? 0;
  const stats = {
    ticketCount: event._count.tickets,
    totalQuantity: result._sum.quantity ?? 0,
    avgQuantity: Math.round(avg * 10) / 10,
  };
  res.json({ ...event, stats });
}

export async function create(req, res) {
  const event = await prisma.event.create({ data: req.body, include: withRelations });
  res.status(201).json(event);
}

export async function update(req, res) {
  const event = await prisma.event.update({
    where: { id: req.id },
    data: req.body,
    include: withRelations,
  });
  res.json(event);
}

// PUT: replace the whole record.
// Fields left out of the body go back to their default (description/organizerId → null, isOpen → true).
export async function replace(req, res) {
  const event = await prisma.event.update({
    where: { id: req.id },
    data: { description: null, isOpen: true, organizerId: null, ...req.body },
    include: withRelations,
  });
  res.json(event);
}

export async function remove(req, res) {
  await prisma.event.delete({ where: { id: req.id } });
  res.status(204).end();
}
