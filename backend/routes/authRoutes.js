import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { adminOnly, studentOnly } from '../middleware/auth.js';
import {
  changeAdminPassword, changeStudentPassword, getAdminMe, getMe, loginAdmin, loginStudent,
  logoutAdmin, logoutStudent, registerStudent, updateAdminProfile, updateStudentProfile
} from '../controllers/authController.js';

const router = Router();
const emailRule = body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail();
const phoneRule = body('phone').trim().matches(/^[0-9+\-\s()]{7,20}$/).withMessage('Please enter a valid phone number.');
const passwordRule = (field) => body(field).isString().isLength({ min: 8, max: 72 }).withMessage('Password must be 8–72 characters long.').matches(/[A-Za-z]/).withMessage('Password must include a letter.').matches(/\d/).withMessage('Password must include a number.');

router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Full name must be 2–80 characters.'),
  emailRule, phoneRule, passwordRule('password'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match.');
    return true;
  }),
  body('course').isMongoId().withMessage('Please select a valid course.')
], validate, registerStudent);

router.post('/login', [emailRule, body('password').isString().notEmpty().withMessage('Password is required.')], validate, loginStudent);
router.post('/admin/login', [emailRule, body('password').isString().notEmpty().withMessage('Password is required.')], validate, loginAdmin);

// Sign out: delete the session from MongoDB and clear the HTTP-only cookie.
router.post('/logout', logoutStudent);
router.post('/admin/logout', logoutAdmin);

// "Who am I?" checks, one per portal. The cookie decides which session is read.
router.get('/me', studentOnly, getMe);
router.get('/admin/me', adminOnly, getAdminMe);

const profileRules = [body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'), body('phone').optional().trim().matches(/^[0-9+\-\s()]{7,20}$/).withMessage('Please enter a valid phone number.')];
router.put('/student/profile', studentOnly, profileRules, validate, updateStudentProfile);
router.put('/student/password', studentOnly, [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required.'),
  passwordRule('newPassword'),
  body('confirmPassword').custom((value, { req }) => { if (value !== req.body.newPassword) throw new Error('New passwords do not match.'); return true; })
], validate, changeStudentPassword);

router.put('/admin/profile', adminOnly, [
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
  body('email').optional().trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail()
], validate, updateAdminProfile);
router.put('/admin/password', adminOnly, [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required.'),
  passwordRule('newPassword'),
  body('confirmPassword').custom((value, { req }) => { if (value !== req.body.newPassword) throw new Error('New passwords do not match.'); return true; })
], validate, changeAdminPassword);

export default router;
