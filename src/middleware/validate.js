import { HttpError } from "../utils/HttpError.js";

const MAX_ID = 2147483647;
const thisYear = () => new Date().getFullYear();

export function validateId(req, res, next) {
  const raw = req.params.id;
  if (!/^\d+$/.test(raw) || Number(raw) <= 0 || Number(raw) > MAX_ID) {
    throw new HttpError(400, "id нь эерэг бүхэл тоо байх ёстой", "id");
  }
  req.id = Number(raw);
  next();
}

function checkBody(req, allowed, required) {
  const body = req.body;
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new HttpError(400, "Body нь JSON объект байх ёстой");
  }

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

function checkText(body, key, nullable = false) {
  const value = body[key];
  if (value === undefined || (value === null && nullable)) return;
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(400, `${key} нь хоосон биш текст байх ёстой`, key);
  }
  body[key] = value.trim();
}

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

export function validateVenue(req, res, next) {
  const body = checkBody(req, ["name"], ["name"]);
  checkText(body, "name");
  next();
}

export function validateOrganizer(req, res, next) {
  const body = checkBody(req, ["name", "foundedYear"], ["name"]);
  checkText(body, "name");
  checkInt(body, "foundedYear", 1900, thisYear(), true);
  next();
}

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

export function validateTicketCreate(req, res, next) {
  const body = checkBody(req, ["quantity", "buyerName", "note"], ["quantity", "buyerName"]);
  checkInt(body, "quantity", 1, 5);
  checkText(body, "buyerName");
  checkText(body, "note", true);
  next();
}

export function validateTicketUpdate(req, res, next) {
  const body = checkBody(req, ["quantity", "note"], []);
  checkInt(body, "quantity", 1, 5);
  checkText(body, "note", true);
  next();
}
