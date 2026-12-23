import { Router } from 'express';
import { body } from 'express-validator';
import { adminOnly } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { publicSettings, publicStats, updateSettings, uploadSettingsImage } from '../controllers/settingsController.js';

const router = Router();
router.get('/', publicSettings);
router.get('/public-stats', publicStats);
router.put('/', adminOnly, [
  body('academyName').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Academy name must be 2–100 characters.'),
  body('tagline').optional().trim().isLength({ max: 180 }).withMessage('Tagline is too long.'),
  body('heroTitle').optional().trim().isLength({ max: 180 }).withMessage('Hero title is too long.'),
  body('heroSubtitle').optional().trim().isLength({ max: 600 }).withMessage('Hero subtitle is too long.'),
  body('email').optional().trim().isEmail().withMessage('Please enter a valid contact email.').normalizeEmail(),
  body('about').optional().trim().isLength({ max: 4000 }).withMessage('About content is too long.'),
  body('mission').optional().trim().isLength({ max: 1500 }).withMessage('Mission content is too long.'),
  body('vision').optional().trim().isLength({ max: 1500 }).withMessage('Vision content is too long.')
], validate, updateSettings);
router.post('/qr', adminOnly, uploadSingle('qr'), uploadSettingsImage('qr', 'qrCodeImage', 'Payment QR code'));
router.post('/logo', adminOnly, uploadSingle('logo'), uploadSettingsImage('logo', 'logo', 'Academy logo'));
export default router;
