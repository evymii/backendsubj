import { prisma } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import {
  parseIntParam,
  parseBoolParam,
  parseEnumParam,
  parseStringParam,
  parseDateParam,
} from '../utils/query.js';
import { countSold, buildStats } from '../utils/pricing.js';

const SORT_FIELDS = ['title', 'year', 'durationMin', 'createdAt', 'startsAt'];
const listInclude = { venue: true, organizer: true };

// ?sort=year&order=asc → Prisma orderBy (id-аар хоёрдогч эрэмбэ)
function parseSort(query) {
  const sort = parseEnumParam(query, 'sort', SORT_FIELDS, 'createdAt');
  const order = parseEnumParam(query, 'order', ['asc', 'desc'], 'desc');
  const first =
    sort === 'startsAt' ? { startsAt: { sort: order, nulls: 'last' } } : { [sort]: order };
  return [first, { id: order }];
}

// Хуудсанд байгаа арга хэмжээ бүрт "sold" нэмнэ — НЭГ л query-ээр
async function attachSold(events) {
  const ids = events.map((e) => e.id);
  const tickets = await prisma.ticket.findMany({
    where: { eventId: { in: ids }, status: { not: 'REFUNDED' } },
    select: { eventId: true, tier: true, quantity: true },
  });
  return events.map((event) => ({
    ...event,
    sold: countSold(tickets.filter((t) => t.eventId === event.id)),
  }));
}

// Жагсаалтын нийтлэг хэсэг: findMany + count нэг ижил where-тэй.
// /venues/:id/events, /organizers/:id/events мөн үүнийг ашиглана.
export async function listEventsWhere(where, query) {
  const { page, limit, skip, take } = parsePagination(query);
  const orderBy = parseSort(query);
  const [events, total] = await prisma.$transaction([
    prisma.event.findMany({ where, orderBy, skip, take, include: listInclude }),
    prisma.event.count({ where }),
  ]);
  return { data: await attachSold(events), meta: buildMeta(page, limit, total) };
}

// GET /events — бүх шүүлтүүр хослож болно
export async function listEvents(req, res) {
  const query = req.query;
  const where = {};

  const q = parseStringParam(query, 'q');
  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
    ];
  }

  const venueId = parseIntParam(query, 'venueId');
  if (venueId !== undefined) where.venueId = venueId;

  const organizerId = parseIntParam(query, 'organizerId');
  if (organizerId !== undefined) where.organizerId = organizerId;

  const hasOrganizer = parseBoolParam(query, 'hasOrganizer');
  if (hasOrganizer === false) {
    if (organizerId !== undefined) {
      throw new HttpError(
        400,
        'organizerId болон hasOrganizer=false зэрэг байж болохгүй',
        'hasOrganizer',
      );
    }
    where.organizerId = null;
  }
  if (hasOrganizer === true && organizerId === undefined) where.organizerId = { not: null };

  const minYear = parseIntParam(query, 'minYear', { min: 1900, max: 2100 });
  const maxYear = parseIntParam(query, 'maxYear', { min: 1900, max: 2100 });
  if (minYear !== undefined && maxYear !== undefined && minYear > maxYear) {
    throw new HttpError(400, 'minYear нь maxYear-ээс их байж болохгүй', 'minYear');
  }
  if (minYear !== undefined || maxYear !== undefined) {
    where.year = {};
    if (minYear !== undefined) where.year.gte = minYear;
    if (maxYear !== undefined) where.year.lte = maxYear;
  }

  const isOpen = parseBoolParam(query, 'isOpen');
  if (isOpen !== undefined) where.isOpen = isOpen;

  const isFeatured = parseBoolParam(query, 'isFeatured');
  if (isFeatured !== undefined) where.isFeatured = isFeatured;

  const day = parseDateParam(query, 'date');
  if (day) where.startsAt = day;

  // Бонус: тасалбарын дундаж тоо ширхэг >= minQuantity
  const minQuantity = parseIntParam(query, 'minQuantity', { min: 1, max: 5 });
  if (minQuantity !== undefined) {
    const groups = await prisma.ticket.groupBy({
      by: ['eventId'],
      having: { quantity: { _avg: { gte: minQuantity } } },
    });
    where.id = { in: groups.map((g) => g.eventId) };
  }

  res.json(await listEventsWhere(where, query));
}

// GET /events/:id — venue, organizer, тасалбарын тоо, статистик
export async function getEvent(req, res) {
  const event = await prisma.event.findUnique({
    where: { id: req.id },
    include: { ...listInclude, _count: { select: { tickets: true } } },
  });
  if (!event) throw new HttpError(404, 'Арга хэмжээ олдсонгүй');

  const tickets = await prisma.ticket.findMany({
    where: { eventId: event.id, status: { not: 'REFUNDED' } },
    select: { tier: true, quantity: true, unitPrice: true },
  });
  const stats = buildStats(tickets);
  res.json({ ...event, sold: stats.sold, stats });
}

// POST /events — байхгүй venueId/organizerId → P2003 → 400 (errorHandler)
export async function createEvent(req, res) {
  const event = await prisma.event.create({ data: req.body, include: listInclude });
  res.status(201).json(event);
}

// PATCH /events/:id — зөвхөн илгээсэн талбаруудыг өөрчилнө
export async function updateEvent(req, res) {
  const current = await prisma.event.findUnique({ where: { id: req.id } });
  if (!current) throw new HttpError(404, 'Арга хэмжээ олдсонгүй');

  // Шинэ болон хуучин утгыг нийлүүлээд он таарч байгааг шалгана
  const merged = { ...current, ...req.body };
  if (merged.startsAt && merged.startsAt.getFullYear() !== merged.year) {
    const field = req.body.startsAt !== undefined ? 'startsAt' : 'year';
    throw new HttpError(400, 'startsAt-ийн он year-тэй таарахгүй байна', field);
  }

  const event = await prisma.event.update({
    where: { id: req.id },
    data: req.body,
    include: listInclude,
  });
  res.json(event);
}

// DELETE /events/:id — Cascade: тасалбарууд нь хамт устна
export async function deleteEvent(req, res) {
  await prisma.event.delete({ where: { id: req.id } });
  res.status(204).end();
}
