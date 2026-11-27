import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { validateId } from '../middleware/validateId.js';
import { ticketUpdateRules } from '../utils/rules.js';
import * as c from '../controllers/tickets.controller.js';

const router = Router();

router.get('/', c.listTickets);
router.patch('/:id', validateId, validate(ticketUpdateRules, { partial: true }), c.updateTicket);
router.delete('/:id', validateId, c.deleteTicket);

export default router;
