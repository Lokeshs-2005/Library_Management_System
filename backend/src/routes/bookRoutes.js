import express from 'express';
import * as bookController from '../controllers/bookController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validation.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.get('/', bookController.getBooks);
router.get('/:id', bookController.getBookById);
router.post('/', authenticate, authorize('ADMIN', 'LIBRARIAN'), validate(schemas.createBook), bookController.createBook);
router.put('/:id', authenticate, authorize('ADMIN', 'LIBRARIAN'), validate(schemas.updateBook), bookController.updateBook);
router.delete('/:id', authenticate, authorize('ADMIN'), bookController.deleteBook);
router.post('/:id/cover', authenticate, authorize('ADMIN', 'LIBRARIAN'), upload.single('cover'), bookController.uploadCover);

export default router;
