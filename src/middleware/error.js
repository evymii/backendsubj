import { HttpError } from "../utils/HttpError.js";

export function notFound(req, res) {
  res.status(404).json({ message: "Хаяг олдсонгүй" });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, field: err.field });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "JSON буруу байна" });
  }
  if (err.type) {
    return res.status(err.status || 400).json({ message: "Хүсэлтийн body буруу байна" });
  }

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

  if (err.code === "P2025") {
    return res.status(404).json({ message: "Бичлэг олдсонгүй" });
  }

  if (err.code === "P2003") {
    const name = String(err.meta?.constraint || err.meta?.field_name);
    const field = name.includes("venueId") ? "venueId" : "organizerId";
    return res.status(400).json({ message: `${field} буруу байна: ийм бичлэг байхгүй`, field });
  }

  if (err.message?.includes("23001")) {
    return res
      .status(409)
      .json({ message: "Энэ байршилд арга хэмжээ бүртгэлтэй тул устгах боломжгүй" });
  }

  if (err.name === "PrismaClientValidationError") {
    return res.status(400).json({ message: "Өгөгдөл буруу байна" });
  }

  console.error(err);
  res.status(500).json({ message: "Серверийн алдаа" });
}
