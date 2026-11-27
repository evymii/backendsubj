import { HttpError } from './HttpError.js';

// Query параметр бүрийг шалгаж, буруу утгад 400 шидэнэ (чимээгүй алгасахгүй).
// ?page=1&page=2 гэвэл массив ирдэг тул string биш бүх утга → 400.

function readString(query, name) {
  const value = query[name];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new HttpError(400, `${name} параметр нэг л удаа ирэх ёстой`, name);
  }
  return value;
}

export function parseIntParam(query, name, { min = 1, max = 2147483647, def } = {}) {
  const raw = readString(query, name);
  if (raw === undefined || raw === '') return def;
  const n = Number(raw);
  if (!/^-?\d+$/.test(raw) || n < min || n > max) {
    throw new HttpError(400, `${name} нь ${min}-${max} хооронд бүхэл тоо байх ёстой`, name);
  }
  return n;
}

export function parseBoolParam(query, name) {
  const raw = readString(query, name);
  if (raw === undefined || raw === '') return undefined;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  throw new HttpError(400, `${name} нь true эсвэл false байх ёстой`, name);
}

export function parseEnumParam(query, name, values, def) {
  const raw = readString(query, name);
  if (raw === undefined || raw === '') return def;
  if (!values.includes(raw)) {
    throw new HttpError(400, `${name} нь ${values.join(', ')}-ийн аль нэг байх ёстой`, name);
  }
  return raw;
}

export function parseStringParam(query, name) {
  const raw = readString(query, name);
  if (raw === undefined || raw.trim() === '') return undefined;
  return raw.trim();
}

// YYYY-MM-DD → тухайн өдрийн { gte, lt } муж (серверийн цагийн бүсээр)
export function parseDateParam(query, name) {
  const raw = readString(query, name);
  if (raw === undefined || raw === '') return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (!match) {
    throw new HttpError(400, `${name} нь YYYY-MM-DD хэлбэртэй байх ёстой`, name);
  }
  const start = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // 2026-02-31 гэх мэт байхгүй өдрийг шалгана
  if (start.getMonth() !== Number(match[2]) - 1 || start.getDate() !== Number(match[3])) {
    throw new HttpError(400, `${name} нь байхгүй огноо байна`, name);
  }
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return { gte: start, lt: end };
}
