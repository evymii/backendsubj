import { HttpError } from "../utils/HttpError.js";

// POST, PATCH-ийн body-г шалгана. Model бүр өөрийн validate функцтэй.
// POST: заавал талбарууд байх ёстой. PATCH: зөвхөн ирсэн талбарыг шалгана.

const MAX_ID = 2147483647; // PostgreSQL Int-ийн дээд хязгаар
const thisYear = () => new Date().getFullYear();

// :id нь зөвхөн эерэг бүхэл тоо байх ёстой ("abc", "0", "1.5", "-3" → 400)
export function validateId(req, res, next) {
  const raw = req.params.id;
  if (!/^\d+$/.test(raw) || Number(raw) <= 0 || Number(raw) > MAX_ID) {
    throw new HttpError(400, "id нь эерэг бүхэл тоо байх ёстой", "id");
  }
  req.id = Number(raw);
  next();
}

// Бүх model-д нийтлэг: body объект эсэх, байхгүй талбар, заавал талбар
function checkBody(req, allowed, required) {
  const body = req.body;
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Body нь JSON объект байх ёстой");
  }

  // Model-д байхгүй талбар ({ "id": 5 }, { "createdAt": "..." }) → 400
  for (const key of Object.keys(body)) {
    if (!allowed.includes(key)) {
      throw new HttpError(400, `${key} талбарыг илгээх боломжгүй`, key);
    }
  }

  if (req.method === "PATCH") {
    if (Object.keys(body).length === 0) {
      throw new HttpError(400, "Өөрчлөх талбар илгээгээгүй байна");
    }
  } else {
    for (const key of required) {
      if (body[key] === undefined) {
        throw new HttpError(400, `${key} заавал шаардлагатай`, key);
      }
    }
  }
  return body;
}

// Текст: хоосон эсвэл зөвхөн зай бол 400. Зайг нь цэвэрлэж хадгална.
function checkText(body, key, nullable = false) {
  const value = body[key];
  if (value === undefined || (value === null && nullable)) return;
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(400, `${key} нь хоосон биш текст байх ёстой`, key);
  }
  body[key] = value.trim();
}

// Бүхэл тоо: "5" (текст) эсвэл 1.5 бол 400
function checkInt(body, key, min, max, nullable = false) {
  const value = body[key];
  if (value === undefined || (value === null && nullable)) return;
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new HttpError(400, `${key} нь ${min}-${max} хооронд бүхэл тоо байх ёстой`, key);
  }
}

function checkBool(body, key) {
  const value = body[key];
  if (value === undefined) return;
  if (typeof value !== "boolean") {
    throw new HttpError(400, `${key} нь true эсвэл false байх ёстой`, key);
  }
}

// A — Venue
export function validateVenue(req, res, next) {
  const body = checkBody(req, ["name"], ["name"]);
  checkText(body, "name");
  next();
}

// D — Organizer
export function validateOrganizer(req, res, next) {
  const body = checkBody(req, ["name", "foundedYear"], ["name"]);
  checkText(body, "name");
  checkInt(body, "foundedYear", 1900, thisYear(), true);
  next();
}

// B — Event. organizerId заавал илгээнэ, гэхдээ null байж болно.
export function validateEvent(req, res, next) {
  const allowed = [
    "title",
    "year",
    "durationMin",
    "description",
    "isOpen",
    "venueId",
    "organizerId",
  ];
  const required = ["title", "year", "durationMin", "venueId", "organizerId"];
  const body = checkBody(req, allowed, required);

  checkText(body, "title");
  checkInt(body, "year", 1900, thisYear() + 1);
  checkInt(body, "durationMin", 1, 1440);
  checkText(body, "description", true);
  checkBool(body, "isOpen");
  checkInt(body, "venueId", 1, MAX_ID);
  checkInt(body, "organizerId", 1, MAX_ID, true);
  next();
}

// C — Ticket үүсгэх. eventId-г URL-аас авна.
export function validateTicketCreate(req, res, next) {
  const body = checkBody(req, ["quantity", "buyerName", "note"], ["quantity", "buyerName"]);
  checkInt(body, "quantity", 1, 5);
  checkText(body, "buyerName");
  checkText(body, "note", true);
  next();
}

// C — Ticket засах. buyerName, eventId засагдахгүй.
export function validateTicketUpdate(req, res, next) {
  const body = checkBody(req, ["quantity", "note"], []);
  checkInt(body, "quantity", 1, 5);
  checkText(body, "note", true);
  next();
}
