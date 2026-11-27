import { HttpError } from '../utils/HttpError.js';

const MAX_INT = 2147483647; // PostgreSQL Int-ийн дээд хязгаар

// :id нь зөвхөн эерэг бүхэл тоо байх ёстой ("abc", "0", "1.5", "-3" → 400)
export function validateId(req, res, next) {
  const raw = req.params.id;
  if (!/^\d+$/.test(raw) || Number(raw) <= 0 || Number(raw) > MAX_INT) {
    throw new HttpError(400, 'id нь эерэг бүхэл тоо байх ёстой', 'id');
  }
  req.id = Number(raw);
  next();
}
