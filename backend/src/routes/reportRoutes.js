import express from 'express';
import * as reportController from '../controllers/reportController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/dashboard', authenticate, authorize('ADMIN', 'LIBRARIAN'), reportController.getDashboard);
router.get('/top-books', authenticate, authorize('ADMIN', 'LIBRARIAN'), reportController.getTopBooks);
router.get('/overdue', authenticate, authorize('ADMIN', 'LIBRARIAN'), reportController.getOverdueReport);
router.get('/fines-revenue', authenticate, authorize('ADMIN', 'LIBRARIAN'), reportController.getFineRevenue);
router.get('/new-members', authenticate, authorize('ADMIN', 'LIBRARIAN'), reportController.getNewMembers);
router.get('/borrowing-trends', authenticate, authorize('ADMIN', 'LIBRARIAN'), reportController.getBorrowingTrends);

export default router;
