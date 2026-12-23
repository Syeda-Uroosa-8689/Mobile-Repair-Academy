import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 140 },
  slug: { type: String, unique: true, index: true },
  description: { type: String, required: true, trim: true, maxlength: 3000 },
  syllabus: { type: [String], default: [] },
  duration: { type: String, required: true, trim: true, maxlength: 60 },
  fees: { type: Number, required: true, min: 0 },
  image: { type: String, default: '/images/course-motherboard.jpg' },
  level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
  available: { type: Boolean, default: true },
  featured: { type: Boolean, default: false }
}, { timestamps: true });

courseSchema.pre('validate', function makeSlug(next) {
  if (!this.slug && this.title) {
    const base = this.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    this.slug = `${base || 'course'}-${Math.random().toString(36).slice(2, 7)}`;
  }
  next();
});

export default mongoose.model('Course', courseSchema);
