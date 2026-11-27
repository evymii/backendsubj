import { prisma } from "../db.js";
import { HttpError } from "../utils/HttpError.js";
import { getPagination, pageMeta } from "../utils/query.js";
import { findEvents } from "./events.controller.js";

const withCount = { _count: { select: { events: true } } };

export async function list(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const [organizers, total] = await prisma.$transaction([
    prisma.organizer.findMany({ skip, take: limit, orderBy: { id: "asc" }, include: withCount }),
    prisma.organizer.count(),
  ]);
  res.json({ data: organizers, meta: pageMeta(page, limit, total) });
}

export async function getOne(req, res) {
  const organizer = await prisma.organizer.findUnique({
    where: { id: req.id },
    include: withCount,
  });
  if (!organizer) throw new HttpError(404, "Зохион байгуулагч олдсонгүй");
  res.json(organizer);
}

export async function create(req, res) {
  const organizer = await prisma.organizer.create({ data: req.body, include: withCount });
  res.status(201).json(organizer);
}

export async function update(req, res) {
  const organizer = await prisma.organizer.update({
    where: { id: req.id },
    data: req.body,
    include: withCount,
  });
  res.json(organizer);
}

export async function remove(req, res) {
  await prisma.organizer.delete({ where: { id: req.id } });
  res.status(204).end();
}

export async function listEvents(req, res) {
  const organizer = await prisma.organizer.findUnique({ where: { id: req.id } });
  if (!organizer) throw new HttpError(404, "Зохион байгуулагч олдсонгүй");
  res.json(await findEvents({ organizerId: req.id }, req.query));
}
