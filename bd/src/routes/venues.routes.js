import { Router } from "express";
import { validateId, validateVenue } from "../middleware/validate.js";
import * as c from "../controllers/venues.controller.js";

const router = Router();

router.get("/", c.list);
router.get("/:id", validateId, c.getOne);
router.post("/", validateVenue, c.create);
router.patch("/:id", validateId, validateVenue, c.update);
router.put("/:id", validateId, validateVenue, c.replace);
router.delete("/:id", validateId, c.remove);
router.get("/:id/events", validateId, c.listEvents);

export default router;
