import { prisma } from '../db.js';
import { HttpError } from '../utils/HttpError.js';
import { parsePagination, buildMeta } from '../utils/pagination.js';
import { listEventsWhere } from './events.controller.js';

const withCount = { _count: { select: { events: true } } };

// GET /organizers
export async function listOrganizers(req, res) {
  const { page, limit, skip, take } = parsePagination(req.query);
  const [data, total] = await prisma.$transaction([
    prisma.organizer.findMany({ skip, take, orderBy: { id: 'asc' }, include: withCount }),
    prisma.organizer.count(),
  ]);
  res.json({ data, meta: buildMeta(page, limit, total) });
}

// GET /organizers/:id
export async function getOrganizer(req, res) {
  const organizer = await prisma.organizer.findUnique({
    where: { id: req.id },
    include: withCount,
  });
  if (!organizer) throw new HttpError(404, 'Зохион байгуулагч олдсонгүй');
  res.json(organizer);
}

// POST /organizers
export async function createOrganizer(req, res) {
  const organizer = await prisma.organizer.create({ data: req.body, include: withCount });
  res.status(201).json(organizer);
}

// PATCH /organizers/:id
export async function updateOrganizer(req, res) {
  const organizer = await prisma.organizer.update({
    where: { id: req.id },
    data: req.body,
    include: withCount,
  });
  res.json(organizer);
}

// DELETE /organizers/:id — SetNull: арга хэмжээнүүд нь organizerId = null болж үлдэнэ
export async function deleteOrganizer(req, res) {
  await prisma.organizer.delete({ where: { id: req.id } });
  res.status(204).end();
}

// GET /organizers/:id/events
export async function listOrganizerEvents(req, res) {
  const organizer = await prisma.organizer.findUnique({ where: { id: req.id } });
  if (!organizer) throw new HttpError(404, 'Зохион байгуулагч олдсонгүй');
  res.json(await listEventsWhere({ organizerId: req.id }, req.query));
}
