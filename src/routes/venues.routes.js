import { Router } from "express";
import { validateId } from "../middleware/validateId.js";
import { validateVenue } from "../middleware/validate.js";
import * as c from "../controllers/venues.controller.js";

const router = Router();

router.get("/", c.list);
router.get("/:id", validateId, c.getOne);
router.post("/", validateVenue, c.create);
router.patch("/:id", validateId, validateVenue, c.update);
router.delete("/:id", validateId, c.remove);
router.get("/:id/events", validateId, c.listEvents);

export default router;
