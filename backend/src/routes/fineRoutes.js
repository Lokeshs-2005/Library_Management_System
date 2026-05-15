import express from 'express';
import * as fineController from '../controllers/fineController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, fineController.getFines);
router.get('/my-fines', authenticate, fineController.getMyFines);
router.get('/members/:memberId', authenticate, fineController.getMemberFines);
router.put('/:id/pay', authenticate, fineController.payFine);
router.put('/:id/waive', authenticate, authorize('ADMIN'), fineController.waiveFine);

export default router;
