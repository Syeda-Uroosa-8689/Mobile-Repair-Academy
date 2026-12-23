import Course from '../models/Course.js';
import Registration from '../models/Registration.js';
import Class from '../models/Class.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { removeUpload } from '../utils/files.js';
import { escapeRegex } from '../utils/query.js';

function parseSyllabus(value) {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === 'string') return value.split('\n').map((item) => item.trim()).filter(Boolean);
  return [];
}

function coursePayload(body) {
  const payload = {};
  if (body.title !== undefined) payload.title = String(body.title).trim();
  if (body.description !== undefined) payload.description = String(body.description).trim();
  if (body.duration !== undefined) payload.duration = String(body.duration).trim();
  if (body.fees !== undefined) payload.fees = Number(body.fees);
  if (body.level !== undefined) payload.level = body.level;
  if (body.available !== undefined) payload.available = body.available === true || body.available === 'true';
  if (body.featured !== undefined) payload.featured = body.featured === true || body.featured === 'true';
  if (body.syllabus !== undefined) payload.syllabus = parseSyllabus(body.syllabus);
  return payload;
}

export const listCourses = asyncHandler(async (req, res) => {
  const { search = '', featured, available, all } = req.query;
  const filter = {};
  // optionalProtect sets req.admin when an administrator is signed in.
  const isAdmin = Boolean(req.admin);
  // Only administrators can request unavailable courses through ?all=true.
  if (all === 'true' && isAdmin) {
    // no availability restriction
  } else if (available === 'false' && isAdmin) {
    filter.available = false;
  } else {
    filter.available = true;
  }
  if (featured === 'true') filter.featured = true;
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { duration: rx }];
  }
  const courses = await Course.find(filter).sort({ featured: -1, createdAt: -1 }).lean();
  res.json({ success: true, courses });
});

export const getCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).lean();
  if (!course) throw new ApiError(404, 'Course not found.');
  if (!course.available && !req.admin) throw new ApiError(404, 'Course not found or no longer available.');
  res.json({ success: true, course });
});

export const createCourse = asyncHandler(async (req, res) => {
  const payload = coursePayload(req.body);
  const course = await Course.create(payload);
  res.status(201).json({ success: true, message: 'Course created successfully.', course });
});

export const updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found.');
  const payload = coursePayload(req.body);
  const oldImage = course.image;
  Object.assign(course, payload);
  if (req.file) course.image = `/uploads/${req.file.filename}`;
  await course.save();
  if (req.file && oldImage !== course.image) await removeUpload(oldImage);
  res.json({ success: true, message: 'Course updated successfully.', course });
});

export const deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) throw new ApiError(404, 'Course not found.');
  const [registrations, classes] = await Promise.all([
    Registration.countDocuments({ course: course._id }),
    Class.countDocuments({ course: course._id })
  ]);
  if (registrations || classes) {
    throw new ApiError(409, 'This course has registrations or scheduled classes. Mark it unavailable instead of deleting it so student records stay intact.');
  }
  await removeUpload(course.image);
  await course.deleteOne();
  res.json({ success: true, message: 'Course deleted successfully.' });
});
