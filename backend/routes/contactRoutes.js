import { Router } from 'express';
import { body } from 'express-validator';
import { adminOnly } from '../middleware/auth.js';
import { contactLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { deleteContactMessage, listContactMessages, submitContact, updateContactStatus } from '../controllers/contactController.js';

const router = Router();
router.post('/', contactLimiter, [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
  body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
  body('phone').optional({ values: 'falsy' }).trim().matches(/^[0-9+\-\s()]{7,20}$/).withMessage('Please enter a valid phone number.'),
  body('subject').trim().isLength({ min: 3, max: 140 }).withMessage('Subject must be 3–140 characters.'),
  body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Message must be 10–3000 characters.')
], validate, submitContact);
router.get('/', adminOnly, listContactMessages);
router.patch('/:id/status', adminOnly, [body('status').isIn(['new', 'read', 'replied']).withMessage('Invalid message status.')], validate, updateContactStatus);
router.delete('/:id', adminOnly, deleteContactMessage);
export default router;
