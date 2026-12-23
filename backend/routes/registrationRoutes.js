import { Router } from 'express';
import { body } from 'express-validator';
import { adminOnly, studentOnly } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createRegistration, getRegistration, listRegistrations, myRegistrations, updateRegistrationStatus } from '../controllers/registrationController.js';

const router = Router();
router.post('/', studentOnly, [
  body('course').isMongoId().withMessage('Please select a valid course.'),
  body('fullName').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be 2–80 characters.'),
  body('phone').optional().trim().matches(/^[0-9+\-\s()]{7,20}$/).withMessage('Please enter a valid phone number.')
], validate, createRegistration);
router.get('/my', studentOnly, myRegistrations);
router.get('/', adminOnly, listRegistrations);
router.get('/:id', adminOnly, getRegistration);
router.patch('/:id/status', adminOnly, [
  body('status').isIn(['confirmed', 'rejected', 'cancelled']).withMessage('Invalid registration status.'),
  body('reason').optional().trim().isLength({ max: 500 }).withMessage('Reason is too long.')
], validate, updateRegistrationStatus);
export default router;
