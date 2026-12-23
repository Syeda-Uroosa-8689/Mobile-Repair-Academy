import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipientType: { type: String, enum: ['student', 'admin'], required: true, index: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  title: { type: String, required: true, maxlength: 140 },
  message: { type: String, required: true, maxlength: 600 },
  type: { type: String, enum: ['registration', 'payment', 'class', 'contact', 'general'], default: 'general' },
  link: { type: String, default: '' },
  isRead: { type: Boolean, default: false, index: true }
}, { timestamps: true });

notificationSchema.index({ recipientType: 1, recipient: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
