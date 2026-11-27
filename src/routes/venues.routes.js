import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { validateId } from '../middleware/validateId.js';
import { venueRules } from '../utils/rules.js';
import * as c from '../controllers/venues.controller.js';

const router = Router();

router.get('/', c.listVenues);
router.get('/:id', validateId, c.getVenue);
router.post('/', validate(venueRules), c.createVenue);
router.patch('/:id', validateId, validate(venueRules, { partial: true }), c.updateVenue);
router.delete('/:id', validateId, c.deleteVenue);
router.get('/:id/events', validateId, c.listVenueEvents);

export default router;
