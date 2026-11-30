import { Router } from "express";
import { validateId, validateOrganizer } from "../middleware/validate.js";
import * as c from "../controllers/organizers.controller.js";

const router = Router();

router.get("/", c.list);
router.get("/:id", validateId, c.getOne);
router.post("/", validateOrganizer, c.create);
router.patch("/:id", validateId, validateOrganizer, c.update);
router.put("/:id", validateId, validateOrganizer, c.replace);
router.delete("/:id", validateId, c.remove);
router.get("/:id/events", validateId, c.listEvents);

export default router;
