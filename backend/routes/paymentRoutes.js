import { Router } from 'express';
import { body } from 'express-validator';
import { adminOnly, studentOnly } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { approvePayment, getPayment, listPayments, myPayments, rejectPayment, submitPayment } from '../controllers/paymentController.js';

const router = Router();
router.post('/', studentOnly, uploadSingle('screenshot'), [
  body('registration').isMongoId().withMessage('Registration is required.'),
  body('transactionId').trim().isLength({ min: 6, max: 80 }).withMessage('Transaction ID / UTR must be 6–80 characters.').matches(/^[A-Za-z0-9_-]+$/).withMessage('Transaction ID may only contain letters, numbers, hyphens, and underscores.'),
  body('amount').isFloat({ min: 1, max: 10000000 }).withMessage('Please enter a valid amount paid.'),
  body('paymentDate').isISO8601().withMessage('Please enter a valid payment date.')
], validate, submitPayment);
router.get('/my', studentOnly, myPayments);
router.get('/', adminOnly, listPayments);
router.get('/:id', adminOnly, getPayment);
router.patch('/:id/approve', adminOnly, approvePayment);
router.patch('/:id/reject', adminOnly, [body('reason').trim().isLength({ min: 3, max: 500 }).withMessage('Please provide a rejection reason (3–500 characters).')], validate, rejectPayment);
export default router;
