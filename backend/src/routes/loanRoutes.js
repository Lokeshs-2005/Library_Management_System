import express from 'express';
import * as loanController from '../controllers/loanController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.get('/', authenticate, loanController.getLoans);
router.get('/my-loans', authenticate, loanController.getMyLoans);
router.post('/issue', authenticate, authorize('ADMIN', 'LIBRARIAN'), validate(schemas.issueLoan), loanController.issueLoan);
router.put('/:id/return', authenticate, authorize('ADMIN', 'LIBRARIAN'), loanController.returnLoan);
router.put('/:id/renew', authenticate, loanController.renewLoan);
router.get('/overdue', authenticate, authorize('ADMIN', 'LIBRARIAN'), loanController.getOverdueLoans);

export default router;
