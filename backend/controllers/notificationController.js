import Notification from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Students see only their own notifications; admins see the shared admin inbox.
function studentFilter(req) {
  return { recipientType: 'student', recipient: req.user._id };
}

function adminFilter() {
  return { recipientType: 'admin', recipient: null };
}

export const listNotifications = asyncHandler(async (req, res) => {
  const filter = req.authType === 'admin' ? adminFilter() : studentFilter(req);
  const [items, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(40).lean(),
    Notification.countDocuments({ ...filter, isRead: false })
  ]);
  res.json({ success: true, items, unreadCount });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, ...(req.authType === 'admin' ? adminFilter() : studentFilter(req)) }, { isRead: true }, { new: true });
  if (!notification) throw new ApiError(404, 'Notification not found.');
  res.json({ success: true, notification });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ ...(req.authType === 'admin' ? adminFilter() : studentFilter(req)), isRead: false }, { isRead: true });
  res.json({ success: true, message: 'All notifications marked as read.' });
});
