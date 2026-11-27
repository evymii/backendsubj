import { prisma } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { listEventsWhere } from './events.controller.js';

const withCount = { _count: { select: { events: true } } };

// GET /venues
export async function listVenues(req, res) {
  const { page, limit, skip, take } = parsePagination(req.query);
  const [data, total] = await prisma.$transaction([
    prisma.venue.findMany({ skip, take, orderBy: { id: 'asc' }, include: withCount }),
    prisma.venue.count(),
  ]);
  res.json({ data, meta: buildMeta(page, limit, total) });
}

// GET /venues/:id
export async function getVenue(req, res) {
  const venue = await prisma.venue.findUnique({ where: { id: req.id }, include: withCount });
  if (!venue) throw new HttpError(404, 'Байршил олдсонгүй');
  res.json(venue);
}

// POST /venues — давхардсан нэр → P2002 → 409 (errorHandler)
export async function createVenue(req, res) {
  const venue = await prisma.venue.create({ data: req.body, include: withCount });
  res.status(201).json(venue);
}

// PATCH /venues/:id — байхгүй id → P2025 → 404
export async function updateVenue(req, res) {
  const venue = await prisma.venue.update({
    where: { id: req.id },
    data: req.body,
    include: withCount,
  });
  res.json(venue);
}

// DELETE /venues/:id — арга хэмжээтэй бол Restrict → PostgreSQL 23001 → errorHandler 409
export async function deleteVenue(req, res) {
  await prisma.venue.delete({ where: { id: req.id } });
  res.status(204).end();
}

// GET /venues/:id/events
export async function listVenueEvents(req, res) {
  const venue = await prisma.venue.findUnique({ where: { id: req.id } });
  if (!venue) throw new HttpError(404, 'Байршил олдсонгүй');
  res.json(await listEventsWhere({ venueId: req.id }, req.query));
}
