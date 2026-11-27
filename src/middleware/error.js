import { HttpError } from "../utils/HttpError.js";

// Ямар ч route таараагүй үед
export function notFound(req, res) {
  res.status(404).json({ message: "Хаяг олдсонгүй" });
}

// Prisma-гийн алдааны кодыг HTTP статус болгох ЦОР ГАНЦ газар.
// Хариу үргэлж { message, field } хэлбэртэй (field нь undefined бол JSON-д орохгүй).
export function errorHandler(err, req, res, next) {
  // 1. Бид өөрсдөө шидсэн алдаа (validate, controller)
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, field: err.field });
  }

  // 2. express.json(): JSON буруу, хэт том body г.м.
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON буруу байна" });
  }
  if (err.type) {
    return res.status(err.status || 400).json({ message: "Хүсэлтийн body буруу байна" });
  }

  // 3. P2002 — @unique / @@unique давхцсан (Venue.name, Ticket eventId+buyerName)
  if (err.code === "P2002") {
    const target = err.meta?.target;
    const field = Array.isArray(target) ? target[target.length - 1] : target;
    if (field === "buyerName") {
      return res
        .status(409)
        .json({ message: "Энэ хүн энэ арга хэмжээнд аль хэдийн тасалбар авсан байна", field });
    }
    return res.status(409).json({ message: `${field} давхардсан байна`, field });
  }

  // 4. P2025 — засах/устгах бичлэг олдсонгүй
  if (err.code === "P2025") {
    return res.status(404).json({ message: "Бичлэг олдсонгүй" });
  }

  // 5. P2003 — байхгүй venueId / organizerId илгээсэн
  if (err.code === "P2003") {
    const name = String(err.meta?.constraint || err.meta?.field_name);
    const field = name.includes("venueId") ? "venueId" : "organizerId";
    return res.status(400).json({ message: `${field} буруу байна: ийм бичлэг байхгүй`, field });
  }

  // 6. onDelete: Restrict — арга хэмжээтэй байршил устгах үед PostgreSQL 23001 код ирдэг
  if (err.message?.includes("23001")) {
    return res
      .status(409)
      .json({ message: "Энэ байршилд арга хэмжээ бүртгэлтэй тул устгах боломжгүй" });
  }

  if (err.name === "PrismaClientValidationError") {
    return res.status(400).json({ message: "Өгөгдөл буруу байна" });
  }

  // Бусад бүх алдаа: server унахгүй, 500 буцаана
  console.error(err);
  res.status(500).json({ message: "Серверийн алдаа" });
}
