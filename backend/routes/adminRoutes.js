import { Router } from 'express';
import { adminOnly } from '../middleware/auth.js';
import { dashboardStats } from '../controllers/dashboardController.js';

const router = Router();
router.get('/stats', adminOnly, dashboardStats);
export default router;
