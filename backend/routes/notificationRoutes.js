import { Router } from 'express';
import { adminOnly, studentOnly } from '../middleware/auth.js';
import { listNotifications, markAllNotificationsRead, markNotificationRead } from '../controllers/notificationController.js';

const router = Router();
// Student notifications (uses the student session cookie).
router.get('/', studentOnly, listNotifications);
router.patch('/read-all', studentOnly, markAllNotificationsRead);
router.patch('/:id/read', studentOnly, markNotificationRead);

// Admin notifications (uses the admin session cookie).
router.get('/admin/list', adminOnly, listNotifications);
router.patch('/admin/read-all', adminOnly, markAllNotificationsRead);
router.patch('/admin/:id/read', adminOnly, markNotificationRead);
export default router;
