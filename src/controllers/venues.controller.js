import { prisma } from "../db.js";
import { HttpError } from "../utils/HttpError.js";
import { getPagination, pageMeta } from "../utils/query.js";
import { findEvents } from "./events.controller.js";

// Байршил бүрт арга хэмжээний тоог хамт буцаана
const withCount = { _count: { select: { events: true } } };

// GET /venues
export async function list(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const [venues, total] = await prisma.$transaction([
    prisma.venue.findMany({ skip, take: limit, orderBy: { id: "asc" }, include: withCount }),
    prisma.venue.count(),
  ]);
  res.json({ data: venues, meta: pageMeta(page, limit, total) });
}

// GET /venues/:id
export async function getOne(req, res) {
  const venue = await prisma.venue.findUnique({ where: { id: req.id }, include: withCount });
  if (!venue) throw new HttpError(404, "Байршил олдсонгүй");
  res.json(venue);
}

// POST /venues — нэр давхцвал P2002 → 409
export async function create(req, res) {
  const venue = await prisma.venue.create({ data: req.body, include: withCount });
  res.status(201).json(venue);
}

// PATCH /venues/:id — байхгүй бол P2025 → 404
export async function update(req, res) {
  const venue = await prisma.venue.update({
    where: { id: req.id },
    data: req.body,
    include: withCount,
  });
  res.json(venue);
}

// DELETE /venues/:id — арга хэмжээтэй бол Restrict → 409 (errorHandler)
export async function remove(req, res) {
  await prisma.venue.delete({ where: { id: req.id } });
  res.status(204).end();
}

// GET /venues/:id/events
export async function listEvents(req, res) {
  const venue = await prisma.venue.findUnique({ where: { id: req.id } });
  if (!venue) throw new HttpError(404, "Байршил олдсонгүй");
  res.json(await findEvents({ venueId: req.id }, req.query));
}
