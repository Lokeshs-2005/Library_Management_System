import express from 'express';
import * as reservationController from '../controllers/reservationController.js';
import { authenticate } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';

const router = express.Router();

router.get('/', authenticate, reservationController.getReservations);
router.post('/', authenticate, validate(schemas.createReservation), reservationController.createReservation);
router.put('/:id/cancel', authenticate, reservationController.cancelReservation);
router.get('/books/:bookId/queue', authenticate, reservationController.getBookQueue);

export default router;
