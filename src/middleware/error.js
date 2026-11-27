import { HttpError } from "../utils/HttpError.js";

export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, field: err.field });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON" });
  }
  if (err.type) {
    return res.status(err.status || 400).json({ message: "Invalid request body" });
  }

  if (err.code === "P2002") {
    const target = err.meta?.target;
    const field = Array.isArray(target) ? target[target.length - 1] : target;
    if (field === "buyerName") {
      return res
        .status(409)
        .json({ message: "This buyer already has a ticket for this event", field });
    }
    return res.status(409).json({ message: `${field} already exists`, field });
  }

  if (err.code === "P2025") {
    return res.status(404).json({ message: "Not found" });
  }

  if (err.code === "P2003") {
    const name = String(err.meta?.constraint || err.meta?.field_name);
    const field = name.includes("venueId") ? "venueId" : "organizerId";
    return res.status(400).json({ message: `${field} does not exist`, field });
  }

  if (err.message?.includes("23001")) {
    return res.status(409).json({ message: "Venue has events, cannot delete" });
  }

  if (err.name === "PrismaClientValidationError") {
    return res.status(400).json({ message: "Invalid data" });
  }

  console.error(err);
  res.status(500).json({ message: "Server error" });
}
