import mongoose from 'mongoose';

const websiteSettingsSchema = new mongoose.Schema({
  key: { type: String, unique: true, default: 'main' },
  academyName: { type: String, default: 'Mobile Repair Academy', trim: true, maxlength: 100 },
  logo: { type: String, default: '' },
  tagline: { type: String, default: 'Master the craft of mobile repair.', maxlength: 180 },
  heroTitle: { type: String, default: 'Turn Broken Phones Into a Professional Career.', maxlength: 180 },
  heroSubtitle: { type: String, default: 'Hands-on mobile repairing courses taught by working technicians. Learn on real motherboards, master diagnostic tools, and build the confidence to repair anything.', maxlength: 600 },
  about: { type: String, default: '', maxlength: 4000 },
  mission: { type: String, default: '', maxlength: 1500 },
  vision: { type: String, default: '', maxlength: 1500 },
  phone: { type: String, default: '+91 98765 43210', maxlength: 30 },
  email: { type: String, default: 'hello@mobilerepairacademy.in', maxlength: 120 },
  address: { type: String, default: '2nd Floor, Tech Plaza, MG Road, Bengaluru, Karnataka 560001', maxlength: 300 },
  social: {
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube: { type: String, default: '' },
    linkedin: { type: String, default: '' }
  },
  upiId: { type: String, default: 'mobilerepairacademy@upi', maxlength: 100 },
  qrCodeImage: { type: String, default: '' },
  paymentInstructions: { type: String, default: 'Scan the academy UPI QR code, pay the exact course fee, and keep the transaction ID or UTR number. Then submit the payment details and a clear screenshot below.' }
}, { timestamps: true });

export default mongoose.model('WebsiteSettings', websiteSettingsSchema);
