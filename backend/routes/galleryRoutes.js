import { Router } from 'express';
import { body } from 'express-validator';
import { adminOnly } from '../middleware/auth.js';
import { uploadMultiple } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { deleteGallery, listGallery, uploadGallery } from '../controllers/galleryController.js';

const router = Router();
router.get('/', listGallery);
router.post('/', adminOnly, uploadMultiple('images', 8), [
  body('title').trim().isLength({ min: 2, max: 120 }).withMessage('Title must be 2–120 characters.'),
  body('category').optional().trim().isLength({ max: 40 }).withMessage('Category is too long.')
], validate, uploadGallery);
router.delete('/:id', adminOnly, deleteGallery);
export default router;
