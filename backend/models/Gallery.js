import mongoose from 'mongoose';

const gallerySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  image: { type: String, required: true },
  category: { type: String, default: 'Workshop', trim: true, maxlength: 40 }
}, { timestamps: true });

export default mongoose.model('Gallery', gallerySchema);
