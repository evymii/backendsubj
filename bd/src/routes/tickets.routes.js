import { Router } from "express";
import { validateId, validateTicketUpdate } from "../middleware/validate.js";
import * as c from "../controllers/tickets.controller.js";

const router = Router();

router.patch("/:id", validateId, validateTicketUpdate, c.update);
router.put("/:id", validateId, validateTicketUpdate, c.replace);
router.delete("/:id", validateId, c.remove);

export default router;
