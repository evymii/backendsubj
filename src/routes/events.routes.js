import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { validateId } from '../middleware/validateId.js';
import { eventRules, ticketCreateRules } from '../utils/rules.js';
import * as events from '../controllers/events.controller.js';
import * as tickets from '../controllers/tickets.controller.js';

const router = Router();

router.get('/', events.listEvents);
router.get('/:id', validateId, events.getEvent);
router.post('/', validate(eventRules), events.createEvent);
router.patch('/:id', validateId, validate(eventRules, { partial: true }), events.updateEvent);
router.delete('/:id', validateId, events.deleteEvent);

router.get('/:id/tickets', validateId, tickets.listEventTickets);
router.post('/:id/tickets', validateId, validate(ticketCreateRules), tickets.createTicket);

export default router;
