import { Router } from 'express';
import { body } from 'express-validator';
import { adminOnly, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { changeStudentPassword, updateStudentProfile } from '../controllers/authController.js';
import { getStudent, listStudents, setStudentStatus } from '../controllers/studentController.js';

const router = Router();
router.put('/profile', protect, [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
  body('phone').optional().trim().matches(/^[0-9+\-\s()]{7,20}$/).withMessage('Please enter a valid phone number.')
], validate, updateStudentProfile);
router.put('/password', protect, [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required.'),
  body('newPassword').isString().isLength({ min: 8, max: 72 }).withMessage('Password must be 8–72 characters long.').matches(/[A-Za-z]/).withMessage('Password must include a letter.').matches(/\d/).withMessage('Password must include a number.'),
  body('confirmPassword').custom((value, { req }) => { if (value !== req.body.newPassword) throw new Error('New passwords do not match.'); return true; })
], validate, changeStudentPassword);
router.get('/', adminOnly, listStudents);
router.get('/:id', adminOnly, getStudent);
router.patch('/:id/status', adminOnly, [body('isActive').isBoolean().withMessage('isActive must be true or false.')], validate, setStudentStatus);
export default router;
