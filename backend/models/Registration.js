import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, required: true, trim: true },
  status: { type: String, enum: ['pending', 'confirmed', 'rejected', 'cancelled'], default: 'pending', index: true },
  paymentStatus: { type: String, enum: ['pending', 'submitted', 'approved', 'rejected'], default: 'pending', index: true },
  rejectionReason: { type: String, default: '' },
  confirmedAt: { type: Date }
}, { timestamps: true });

registrationSchema.index({ student: 1, course: 1 }, { unique: true });

export default mongoose.model('Registration', registrationSchema);
