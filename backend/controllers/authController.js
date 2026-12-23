import User from '../models/User.js';
import Admin from '../models/Admin.js';
import Registration from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { startSession, endSession, endAllSessions } from '../utils/sessions.js';
import { createOrReopenRegistration } from '../utils/registrations.js';
import { notifyStudent } from '../utils/notify.js';

export const registerStudent = asyncHandler(async (req, res) => {
  const { name, email, phone, password, course } = req.body;
  const normalizedEmail = String(email).toLowerCase().trim();
  if (await User.exists({ email: normalizedEmail })) {
    throw new ApiError(409, 'An account with this email already exists. Please sign in instead.');
  }

  const user = await User.create({ name: name.trim(), email: normalizedEmail, phone: phone.trim(), password });
  let created;
  try {
    created = await createOrReopenRegistration(user, course, { fullName: name, email: normalizedEmail, phone });
  } catch (error) {
    await User.deleteOne({ _id: user._id });
    throw error;
  }

  await notifyStudent(user._id, {
    title: 'Registration submitted',
    message: `Your registration for ${created.course.title} has been received. Complete the payment and submit your UTR to continue.`,
    type: 'registration', link: '/student/courses'
  });

  // Sign the new student in straight away by setting an HTTP-only session cookie.
  await startSession(res, 'student', user._id);
  res.status(201).json({
    success: true,
    message: 'Account created. Complete your payment to confirm your seat.',
    user: user.toJSON(),
    registration: created.registration,
    course: created.course
  });
});

export const loginStudent = asyncHandler(async (req, res) => {
  const email = String(req.body.email).toLowerCase().trim();
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (!user.isActive) throw new ApiError(403, 'Your account has been deactivated. Please contact the academy.');

  await startSession(res, 'student', user._id);
  res.json({ success: true, message: `Welcome back, ${user.name.split(' ')[0]}.`, user: user.toJSON() });
});

export const loginAdmin = asyncHandler(async (req, res) => {
  const email = String(req.body.email).toLowerCase().trim();
  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin || !(await admin.comparePassword(req.body.password))) {
    throw new ApiError(401, 'Invalid administrator email or password.');
  }
  await startSession(res, 'admin', admin._id);
  res.json({ success: true, message: 'Administrator signed in.', admin: admin.toJSON() });
});

export const logoutStudent = asyncHandler(async (req, res) => {
  await endSession(req, res, 'student');
  res.json({ success: true, message: 'You have been signed out.' });
});

export const logoutAdmin = asyncHandler(async (req, res) => {
  await endSession(req, res, 'admin');
  res.json({ success: true, message: 'Administrator signed out.' });
});

// Returns the student signed in with the student cookie (401 when none).
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, accountType: 'student', user: req.user.toJSON() });
});

// Returns the admin signed in with the admin cookie (401 when none).
export const getAdminMe = asyncHandler(async (req, res) => {
  res.json({ success: true, accountType: 'admin', user: req.admin.toJSON() });
});

export const updateStudentProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (name !== undefined) req.user.name = name.trim();
  if (phone !== undefined) req.user.phone = phone.trim();
  await req.user.save();

  await Registration.updateMany({ student: req.user._id, status: { $in: ['pending', 'confirmed'] } }, { $set: { fullName: req.user.name, phone: req.user.phone } });
  res.json({ success: true, message: 'Profile updated successfully.', user: req.user.toJSON() });
});

export const changeStudentPassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect.');
  user.password = req.body.newPassword;
  await user.save();
  // Sign out every other device/session for safety, then keep this one active.
  await endAllSessions('student', user._id);
  await startSession(res, 'student', user._id);
  res.json({ success: true, message: 'Password changed successfully.' });
});

export const updateAdminProfile = asyncHandler(async (req, res) => {
  if (req.body.name !== undefined) req.admin.name = req.body.name.trim();
  if (req.body.email !== undefined) {
    const email = String(req.body.email).toLowerCase().trim();
    const clash = await Admin.exists({ email, _id: { $ne: req.admin._id } });
    if (clash) throw new ApiError(409, 'That email is already in use by another administrator.');
    req.admin.email = email;
  }
  await req.admin.save();
  res.json({ success: true, message: 'Administrator profile updated.', admin: req.admin.toJSON() });
});

export const changeAdminPassword = asyncHandler(async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.comparePassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect.');
  admin.password = req.body.newPassword;
  await admin.save();
  // Sign out every other session for safety, then keep this one active.
  await endAllSessions('admin', admin._id);
  await startSession(res, 'admin', admin._id);
  res.json({ success: true, message: 'Password changed successfully.' });
});
