import { Router } from "express";
import { validateId, validateEvent, validateTicketCreate } from "../middleware/validate.js";
import * as events from "../controllers/events.controller.js";
import * as tickets from "../controllers/tickets.controller.js";

const router = Router();

router.get("/", events.list);
router.get("/:id", validateId, events.getOne);
router.post("/", validateEvent, events.create);
router.patch("/:id", validateId, validateEvent, events.update);
router.put("/:id", validateId, validateEvent, events.replace);
router.delete("/:id", validateId, events.remove);

router.get("/:id/tickets", validateId, tickets.listForEvent);
router.post("/:id/tickets", validateId, validateTicketCreate, tickets.create);

export default router;
