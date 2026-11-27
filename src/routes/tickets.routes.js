import { Router } from "express";
import { validateId } from "../middleware/validateId.js";
import { validateTicketUpdate } from "../middleware/validate.js";
import * as c from "../controllers/tickets.controller.js";

const router = Router();

router.patch("/:id", validateId, validateTicketUpdate, c.update);
router.delete("/:id", validateId, c.remove);

export default router;
