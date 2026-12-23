import WebsiteSettings from '../models/WebsiteSettings.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { removeUpload } from '../utils/files.js';
import Course from '../models/Course.js';
import Class from '../models/Class.js';
import Registration from '../models/Registration.js';
import Gallery from '../models/Gallery.js';

const EDITABLE = ['academyName', 'tagline', 'heroTitle', 'heroSubtitle', 'about', 'mission', 'vision', 'phone', 'email', 'address', 'upiId', 'paymentInstructions'];
const SOCIAL_KEYS = ['facebook', 'instagram', 'youtube', 'linkedin'];

async function getOrCreateSettings() {
  return WebsiteSettings.findOneAndUpdate(
    { key: 'main' },
    { $setOnInsert: { key: 'main' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
}

export const publicSettings = asyncHandler(async (_req, res) => {
  const settings = await getOrCreateSettings();
  res.json({ success: true, settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await getOrCreateSettings();
  for (const field of EDITABLE) {
    if (req.body[field] !== undefined) settings[field] = String(req.body[field]).trim();
  }
  if (req.body.social && typeof req.body.social === 'object') {
    settings.social = settings.social || {};
    for (const key of SOCIAL_KEYS) {
      if (req.body.social[key] !== undefined) settings.social[key] = String(req.body.social[key]).trim();
    }
  }
  await settings.save();
  res.json({ success: true, message: 'Website settings saved.', settings });
});

export const uploadSettingsImage = (field, target, label) => asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, `Please choose a ${label} image.`);
  const settings = await getOrCreateSettings();
  const oldValue = settings[target];
  settings[target] = `/uploads/${req.file.filename}`;
  await settings.save();
  if (oldValue && oldValue !== settings[target]) await removeUpload(oldValue);
  res.json({ success: true, message: `${label} updated successfully.`, settings });
});

export const publicStats = asyncHandler(async (_req, res) => {
  const [totalCourses, pendingClasses, galleryImages, confirmedEnrollments, confirmedStudents] = await Promise.all([
    Course.countDocuments({ available: true }),
    Class.find({ status: 'scheduled' }).select('date startTime endTime').lean(),
    Gallery.countDocuments(),
    Registration.countDocuments({ status: 'confirmed' }),
    Registration.distinct('student', { status: 'confirmed' })
  ]);
  const now = new Date();
  const upcomingClasses = pendingClasses.filter((cls) => new Date(`${cls.date}T${cls.endTime}:00+05:30`).getTime() > now.getTime()).length;
  res.json({ success: true, stats: { totalCourses, upcomingClasses, galleryImages, confirmedEnrollments, studentsTrained: confirmedStudents.length } });
});
