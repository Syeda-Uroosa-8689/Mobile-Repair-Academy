import mongoose from 'mongoose';

const classSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  date: { type: String, required: true, index: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  mode: { type: String, enum: ['ONLINE', 'OFFLINE'], required: true, index: true },
  meetingLink: { type: String, default: '' },
  location: { type: String, default: '' },
  instructor: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  status: { type: String, enum: ['scheduled', 'cancelled'], default: 'scheduled', index: true },
  cancelReason: { type: String, default: '' },
  rescheduleNote: { type: String, default: '' }
}, { timestamps: true });

classSchema.index({ date: 1, startTime: 1 });

export default mongoose.model('Class', classSchema);
