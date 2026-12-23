import Registration from '../models/Registration.js';
import Payment from '../models/Payment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { createOrReopenRegistration } from '../utils/registrations.js';
import { escapeRegex, paged, pagination } from '../utils/query.js';
import { notifyStudent } from '../utils/notify.js';

export const createRegistration = asyncHandler(async (req, res) => {
  const { registration, course } = await createOrReopenRegistration(req.user, req.body.course, req.body);
  await notifyStudent(req.user._id, {
    title: 'Registration submitted',
    message: `Your registration for ${course.title} has been received. Complete the payment to confirm your seat.`,
    type: 'registration', link: '/student/courses'
  });
  res.status(201).json({ success: true, message: 'Registration submitted. Please complete payment.', registration, course });
});

export const myRegistrations = asyncHandler(async (req, res) => {
  const registrations = await Registration.find({ student: req.user._id }).populate('course').sort({ createdAt: -1 }).lean();
  const ids = registrations.map((item) => item._id);
  const payments = await Payment.find({ registration: { $in: ids } }).sort({ createdAt: -1 }).lean();
  const latestByRegistration = new Map();
  for (const payment of payments) {
    const key = String(payment.registration);
    if (!latestByRegistration.has(key)) latestByRegistration.set(key, payment);
  }
  const items = registrations.map((item) => ({ ...item, latestPayment: latestByRegistration.get(String(item._id)) || null }));
  res.json({ success: true, registrations: items });
});

export const listRegistrations = asyncHandler(async (req, res) => {
  const { status = '', paymentStatus = '', course = '', search = '' } = req.query;
  const { page, limit, skip } = pagination(req.query);
  const filter = {};
  if (status) filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (course) filter.course = course;
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }];
  }
  const [items, total] = await Promise.all([
    Registration.find(filter).populate('student', 'name email phone isActive').populate('course', 'title fees duration image').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Registration.countDocuments(filter)
  ]);
  const latestPayments = new Map();
  const payments = await Payment.find({ registration: { $in: items.map((item) => item._id) } }).sort({ createdAt: -1 }).lean();
  for (const payment of payments) {
    const key = String(payment.registration);
    if (!latestPayments.has(key)) latestPayments.set(key, payment);
  }
  res.json({ success: true, items: items.map((item) => ({ ...item, latestPayment: latestPayments.get(String(item._id)) || null })), pagination: paged(total, page, limit) });
});

export const getRegistration = asyncHandler(async (req, res) => {
  const registration = await Registration.findById(req.params.id).populate('student', 'name email phone isActive').populate('course').lean();
  if (!registration) throw new ApiError(404, 'Registration not found.');
  const payments = await Payment.find({ registration: registration._id }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, registration, payments });
});

export const updateRegistrationStatus = asyncHandler(async (req, res) => {
  const { status, reason = '' } = req.body;
  if (!['confirmed', 'rejected', 'cancelled'].includes(status)) throw new ApiError(422, 'Invalid registration status.');
  const registration = await Registration.findById(req.params.id).populate('course', 'title');
  if (!registration) throw new ApiError(404, 'Registration not found.');

  if (status === 'confirmed') {
    if (registration.paymentStatus !== 'approved' || !(await Payment.exists({ registration: registration._id, status: 'approved' }))) {
      throw new ApiError(400, 'A registration can only be confirmed after its payment has been verified and approved in Payment Management.');
    }
    registration.status = 'confirmed';
    registration.confirmedAt = registration.confirmedAt || new Date();
  } else {
    if (registration.status === 'confirmed' && status === 'rejected') {
      throw new ApiError(400, 'A confirmed registration should be cancelled rather than rejected, so the student record stays accurate.');
    }
    registration.status = status;
    registration.rejectionReason = String(reason || '').trim();
  }
  await registration.save();

  const label = status === 'confirmed' ? 'confirmed' : status === 'cancelled' ? 'cancelled' : 'rejected';
  await notifyStudent(registration.student, {
    title: `Registration ${label}`,
    message: `Your registration for ${registration.course.title} has been ${label}.${registration.rejectionReason ? ` Reason: ${registration.rejectionReason}` : ''}`,
    type: 'registration', link: '/student'
  });
  res.json({ success: true, message: `Registration ${label}.`, registration });
});
