import { HttpError } from "./HttpError.js";

// Query параметрүүдийг шалгана. Буруу утга ирвэл 400 (чимээгүй алгасахгүй).

// ?page=1&page=2 гэвэл массив ирдэг тул string биш бол 400
function read(query, name) {
  const value = query[name];
  if (value === undefined || value === "") return undefined;
  if (typeof value !== "string") {
    throw new HttpError(400, `${name} нэг л удаа ирэх ёстой`, name);
  }
  return value;
}

export function queryInt(query, name, min, max) {
  const value = read(query, name);
  if (value === undefined) return undefined;

  const number = Number(value);
  if (!Number.isInteger(number) || number < min || number > max) {
    throw new HttpError(400, `${name} нь ${min}-${max} хооронд бүхэл тоо байх ёстой`, name);
  }
  return number;
}

export function queryBool(query, name) {
  const value = read(query, name);
  if (value === undefined) return undefined;
  if (value === "true") return true;
  if (value === "false") return false;
  throw new HttpError(400, `${name} нь true эсвэл false байх ёстой`, name);
}

export function queryEnum(query, name, values) {
  const value = read(query, name);
  if (value === undefined) return undefined;
  if (!values.includes(value)) {
    throw new HttpError(400, `${name} нь ${values.join(", ")}-ийн аль нэг байх ёстой`, name);
  }
  return value;
}

export function queryText(query, name) {
  const value = read(query, name);
  if (value === undefined) return undefined;
  return value.trim() || undefined;
}

// ?page=2&limit=10 → { page, limit, skip }
export function getPagination(query) {
  const page = queryInt(query, "page", 1, 100000) ?? 1;
  const limit = queryInt(query, "limit", 1, 50) ?? 10;
  return { page, limit, skip: (page - 1) * limit };
}

export function pageMeta(page, limit, total) {
  return { page, limit, total, pages: Math.ceil(total / limit) };
}
