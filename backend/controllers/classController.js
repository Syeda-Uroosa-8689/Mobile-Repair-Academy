import Class from '../models/Class.js';
import Registration from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getClassStatus, isValidDateString, isValidTimeString, nowIST, toISTDateString } from '../utils/time.js';
import { notifyCourseStudents } from '../utils/notify.js';
import { removeUpload } from '../utils/files.js';
import { escapeRegex, paged, pagination } from '../utils/query.js';

const EDITABLE_FIELDS = ['title', 'course', 'description', 'date', 'startTime', 'endTime', 'mode', 'meetingLink', 'location', 'instructor'];

function validateSchedule({ date, startTime, endTime }) {
  if (!isValidDateString(date)) throw new ApiError(422, 'Please provide a valid class date.');
  if (!isValidTimeString(startTime) || !isValidTimeString(endTime)) throw new ApiError(422, 'Please provide valid start and end times.');
  if (endTime <= startTime) throw new ApiError(422, 'End time must be later than the start time.');
}

function validateMode({ mode, meetingLink, location }) {
  if (!['ONLINE', 'OFFLINE'].includes(mode)) throw new ApiError(422, 'Class mode must be ONLINE or OFFLINE.');
  if (mode === 'ONLINE') {
    if (!/^https?:\/\/\S+$/i.test(String(meetingLink || '').trim())) throw new ApiError(422, 'A valid meeting link (starting with http:// or https://) is required for online classes.');
  } else if (!String(location || '').trim()) {
    throw new ApiError(422, 'Academy location is required for offline classes.');
  }
}

function courseIdOf(cls) {
  return cls.course && cls.course._id ? cls.course._id : cls.course;
}

function serializeClass(cls, { audience = 'public', now = new Date() } = {}) {
  const status = getClassStatus(cls, now);
  const out = {
    _id: cls._id,
    title: cls.title,
    course: cls.course,
    description: cls.description,
    date: cls.date,
    startTime: cls.startTime,
    endTime: cls.endTime,
    mode: cls.mode,
    instructor: cls.instructor,
    image: cls.image || '',
    status,
    scheduledStatus: cls.status,
    rescheduleNote: cls.rescheduleNote || '',
    createdAt: cls.createdAt,
    updatedAt: cls.updatedAt
  };
  if (audience === 'admin') {
    out.meetingLink = cls.meetingLink || '';
    out.location = cls.location || '';
    out.cancelReason = cls.cancelReason || '';
    out.canJoin = status === 'LIVE NOW' && cls.mode === 'ONLINE';
    return out;
  }
  if (audience === 'student') {
    out.location = cls.mode === 'OFFLINE' ? (cls.location || '') : '';
    // Meeting links are only revealed while the online class is actually live.
    out.meetingLink = status === 'LIVE NOW' && cls.mode === 'ONLINE' ? (cls.meetingLink || '') : '';
    out.canJoin = status === 'LIVE NOW' && cls.mode === 'ONLINE' && Boolean(cls.meetingLink);
    out.cancelReason = status === 'CANCELLED' ? (cls.cancelReason || '') : '';
    return out;
  }
  out.location = cls.mode === 'OFFLINE' ? (cls.location || '') : '';
  out.canJoin = false;
  return out;
}

export const publicClasses = asyncHandler(async (req, res) => {
  const now = new Date();
  const filter = { status: 'scheduled' };
  if (req.query.course) filter.course = req.query.course;
  if (req.query.mode) filter.mode = req.query.mode;
  const classes = await Class.find(filter).populate('course', 'title fees duration image').lean();
  const visible = classes
    .map((cls) => serializeClass(cls, { audience: 'public', now }))
    .filter((cls) => ['UPCOMING', 'LIVE NOW'].includes(cls.status))
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`));
  res.json({ success: true, classes: visible, serverNow: nowIST() });
});

export const adminClasses = asyncHandler(async (req, res) => {
  const { course = '', mode = '', status = '', dateFrom = '', dateTo = '', search = '' } = req.query;
  const { page, limit, skip } = pagination(req.query, 50);
  const filter = {};
  if (course) filter.course = course;
  if (mode) filter.mode = mode;
  if (dateFrom || dateTo) {
    filter.date = {};
    if (dateFrom) filter.date.$gte = dateFrom;
    if (dateTo) filter.date.$lte = dateTo;
  }
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { instructor: rx }, { description: rx }];
  }
  const docs = await Class.find(filter).populate('course', 'title').sort({ date: -1, startTime: -1 }).lean();
  const now = new Date();
  let items = docs.map((cls) => serializeClass(cls, { audience: 'admin', now }));
  if (status) items = items.filter((cls) => cls.status === status);
  const total = items.length;
  items = items.slice(skip, skip + limit);
  res.json({ success: true, items, pagination: paged(total, page, limit), serverNow: nowIST() });
});

export const studentClasses = asyncHandler(async (req, res) => {
  const confirmed = await Registration.find({ student: req.user._id, status: 'confirmed' }).select('course').lean();
  const courseIds = confirmed.map((item) => item.course);
  const docs = await Class.find({ course: { $in: courseIds } }).populate('course', 'title image duration').sort({ date: 1, startTime: 1 }).lean();
  const now = new Date();
  const classes = docs.map((cls) => serializeClass(cls, { audience: 'student', now }));
  res.json({ success: true, classes, serverNow: nowIST() });
});

export const createClass = asyncHandler(async (req, res) => {
  const payload = {};
  for (const field of EDITABLE_FIELDS) if (req.body[field] !== undefined) payload[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
  validateSchedule(payload);
  validateMode(payload);
  if (payload.mode === 'ONLINE') payload.location = '';
  if (payload.mode === 'OFFLINE') payload.meetingLink = '';
  if (req.file) payload.image = `/uploads/${req.file.filename}`;

  const cls = await Class.create({ ...payload, status: 'scheduled' });
  await notifyCourseStudents(cls.course, {
    title: 'New class scheduled',
    message: `${cls.title} is scheduled for ${cls.date}, ${cls.startTime}–${cls.endTime} IST (${cls.mode === 'ONLINE' ? 'Online' : `Offline at ${cls.location}`}).`,
    type: 'class', link: '/student/classes'
  });
  const populated = await cls.populate('course', 'title');
  res.status(201).json({ success: true, message: 'Class scheduled successfully.', class: serializeClass(populated.toObject(), { audience: 'admin' }) });
});

export const updateClass = asyncHandler(async (req, res) => {
  const cls = await Class.findById(req.params.id);
  if (!cls) throw new ApiError(404, 'Class not found.');
  const previous = { date: cls.date, startTime: cls.startTime, endTime: cls.endTime };

  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) cls[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
  }
  validateSchedule(cls);
  validateMode(cls);
  if (cls.mode === 'ONLINE') cls.location = '';
  if (cls.mode === 'OFFLINE') cls.meetingLink = '';
  const oldImage = cls.image;
  if (req.file) cls.image = `/uploads/${req.file.filename}`;
  await cls.save();
  if (req.file && oldImage !== cls.image) await removeUpload(oldImage);

  const changed = previous.date !== cls.date || previous.startTime !== cls.startTime || previous.endTime !== cls.endTime;
  if (changed && cls.status === 'scheduled') {
    cls.rescheduleNote = String(req.body.rescheduleNote || '').trim();
    await cls.save();
    await notifyCourseStudents(cls.course, {
      title: 'Class rescheduled',
      message: `${cls.title} has been moved to ${cls.date}, ${cls.startTime}–${cls.endTime} IST.${cls.rescheduleNote ? ` Note: ${cls.rescheduleNote}` : ''}`,
      type: 'class', link: '/student/classes'
    });
  }
  const populated = await cls.populate('course', 'title');
  res.json({ success: true, message: changed ? 'Class rescheduled and students notified.' : 'Class updated successfully.', class: serializeClass(populated.toObject(), { audience: 'admin' }) });
});

export const rescheduleClass = asyncHandler(async (req, res) => {
  const cls = await Class.findById(req.params.id);
  if (!cls) throw new ApiError(404, 'Class not found.');
  if (cls.status === 'cancelled') throw new ApiError(400, 'Cancelled classes cannot be rescheduled. Edit the class to restore it first.');
  if (getClassStatus(cls) === 'COMPLETED') throw new ApiError(400, 'Completed classes cannot be rescheduled.');
  const { date, startTime, endTime, note = '' } = req.body;
  validateSchedule({ date, startTime, endTime });
  cls.date = date;
  cls.startTime = startTime;
  cls.endTime = endTime;
  cls.rescheduleNote = String(note).trim();
  await cls.save();
  await notifyCourseStudents(cls.course, {
    title: 'Class rescheduled',
    message: `${cls.title} has been moved to ${cls.date}, ${cls.startTime}–${cls.endTime} IST.${cls.rescheduleNote ? ` Note: ${cls.rescheduleNote}` : ''}`,
    type: 'class', link: '/student/classes'
  });
  const populated = await cls.populate('course', 'title');
  res.json({ success: true, message: 'Class rescheduled and students notified.', class: serializeClass(populated.toObject(), { audience: 'admin' }) });
});

export const cancelClass = asyncHandler(async (req, res) => {
  const cls = await Class.findById(req.params.id);
  if (!cls) throw new ApiError(404, 'Class not found.');
  if (cls.status === 'cancelled') throw new ApiError(409, 'This class is already cancelled.');
  if (getClassStatus(cls) === 'COMPLETED') throw new ApiError(400, 'Completed classes cannot be cancelled.');
  const reason = String(req.body.reason || '').trim();
  if (reason.length < 3) throw new ApiError(422, 'Please provide a cancellation reason (at least 3 characters).');
  cls.status = 'cancelled';
  cls.cancelReason = reason;
  await cls.save();
  await notifyCourseStudents(cls.course, {
    title: 'Class cancelled',
    message: `${cls.title} scheduled for ${cls.date} has been cancelled. Reason: ${reason}`,
    type: 'class', link: '/student/classes'
  });
  const populated = await cls.populate('course', 'title');
  res.json({ success: true, message: 'Class cancelled and students notified.', class: serializeClass(populated.toObject(), { audience: 'admin' }) });
});

export const deleteClass = asyncHandler(async (req, res) => {
  const cls = await Class.findById(req.params.id);
  if (!cls) throw new ApiError(404, 'Class not found.');
  await removeUpload(cls.image);
  await cls.deleteOne();
  res.json({ success: true, message: 'Class deleted permanently.' });
});
