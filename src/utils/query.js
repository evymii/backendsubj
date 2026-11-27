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
