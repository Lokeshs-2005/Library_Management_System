import express from 'express';
import * as memberController from '../controllers/memberController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.get('/', authenticate, authorize('ADMIN', 'LIBRARIAN'), memberController.getMembers);
router.get('/:id', authenticate, memberController.getMemberById);
router.post('/', authenticate, authorize('ADMIN', 'LIBRARIAN'), validate(schemas.createMember), memberController.createMember);
router.put('/:id', authenticate, memberController.updateMember);
router.delete('/:id', authenticate, authorize('ADMIN'), memberController.deleteMember);
router.get('/:id/history', authenticate, memberController.getMemberHistory);

export default router;
