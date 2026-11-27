import { Router } from "express";
import { validateId } from "../middleware/validateId.js";
import { validateOrganizer } from "../middleware/validate.js";
import * as c from "../controllers/organizers.controller.js";

const router = Router();

router.get("/", c.list);
router.get("/:id", validateId, c.getOne);
router.post("/", validateOrganizer, c.create);
router.patch("/:id", validateId, validateOrganizer, c.update);
router.delete("/:id", validateId, c.remove);
router.get("/:id/events", validateId, c.listEvents);

export default router;
