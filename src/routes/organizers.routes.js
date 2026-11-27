import { Router } from 'express';
import { validate } from '../middleware/validate.js';
import { validateId } from '../middleware/validateId.js';
import { organizerRules } from '../utils/rules.js';
import * as c from '../controllers/organizers.controller.js';

const router = Router();

router.get('/', c.listOrganizers);
router.get('/:id', validateId, c.getOrganizer);
router.post('/', validate(organizerRules), c.createOrganizer);
router.patch('/:id', validateId, validate(organizerRules, { partial: true }), c.updateOrganizer);
router.delete('/:id', validateId, c.deleteOrganizer);
router.get('/:id/events', validateId, c.listOrganizerEvents);

export default router;
