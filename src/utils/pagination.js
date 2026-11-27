import { parseIntParam } from './query.js';

// ?page=2&limit=10 → { page, limit, skip, take }
export function parsePagination(query) {
  const page = parseIntParam(query, 'page', { min: 1, def: 1 });
  const limit = parseIntParam(query, 'limit', { min: 1, max: 50, def: 10 });
  return { page, limit, skip: (page - 1) * limit, take: limit };
}

export function buildMeta(page, limit, total) {
  return { page, limit, total, pages: Math.ceil(total / limit) };
}
