import { Router } from "express";
import venues from "./venues.routes.js";
import organizers from "./organizers.routes.js";
import events from "./events.routes.js";
import tickets from "./tickets.routes.js";

const router = Router();

router.use("/venues", venues);
router.use("/organizers", organizers);
router.use("/events", events);
router.use("/tickets", tickets);

export default router;
