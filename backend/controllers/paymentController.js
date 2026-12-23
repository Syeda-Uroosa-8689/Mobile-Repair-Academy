import mongoose from 'mongoose';
import Payment from '../models/Payment.js';
import Registration from '../models/Registration.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, paged, pagination } from '../utils/query.js';
import { notifyAdmin, notifyStudent } from '../utils/notify.js';
import { removeUpload } from '../utils/files.js';

export const submitPayment = asyncHandler(async (req, res) => {
  const registration = await Registration.findById(req.body.registration).populate('course', 'title fees');
  if (!registration) {
    if (req.file) await removeUpload(`/uploads/${req.file.filename}`);
    throw new ApiError(404, 'Registration not found.');
  }
  if (String(registration.student) !== String(req.user._id)) {
    if (req.file) await removeUpload(`/uploads/${req.file.filename}`);
    throw new ApiError(403, 'You can only submit payment for your own registration.');
  }
  if (registration.status === 'confirmed' || registration.paymentStatus === 'approved') {
    if (req.file) await removeUpload(`/uploads/${req.file.filename}`);
    throw new ApiError(409, 'This registration is already confirmed. No further payment is needed.');
  }
  if (registration.status === 'cancelled') {
    if (req.file) await removeUpload(`/uploads/${req.file.filename}`);
    throw new ApiError(400, 'This registration has been cancelled.');
  }
  if (!req.file) throw new ApiError(400, 'Payment screenshot is required.');

  const existingPending = await Payment.exists({ registration: registration._id, status: 'pending' });
  if (existingPending) {
    await removeUpload(`/uploads/${req.file.filename}`);
    throw new ApiError(409, 'A payment is already awaiting verification for this registration. Please wait for the admin to review it.');
  }

  const transactionId = String(req.body.transactionId).trim().toUpperCase();
  if (await Payment.exists({ transactionId })) {
    await removeUpload(`/uploads/${req.file.filename}`);
    throw new ApiError(409, 'This transaction ID / UTR has already been submitted.');
  }
  const paymentDate = new Date(req.body.paymentDate);
  if (Number.isNaN(paymentDate.getTime())) {
    await removeUpload(`/uploads/${req.file.filename}`);
    throw new ApiError(422, 'Please provide a valid payment date.');
  }
  if (paymentDate.getTime() > Date.now() + 10 * 60 * 1000) {
    await removeUpload(`/uploads/${req.file.filename}`);
    throw new ApiError(422, 'Payment date cannot be in the future.');
  }

  let payment;
  try {
    payment = await Payment.create({
      registration: registration._id,
      student: req.user._id,
      course: registration.course._id,
      amount: Number(req.body.amount),
      transactionId,
      screenshot: `/uploads/${req.file.filename}`,
      paymentDate,
      status: 'pending'
    });
  } catch (error) {
    await removeUpload(`/uploads/${req.file.filename}`);
    throw error;
  }

  registration.paymentStatus = 'submitted';
  registration.rejectionReason = '';
  await registration.save();

  await Promise.all([
    notifyAdmin({
      title: 'New payment awaiting verification',
      message: `${req.user.name} submitted ${transactionId} for ${registration.course.title} (₹${payment.amount.toLocaleString('en-IN')}).`,
      type: 'payment', link: '/admin/payments'
    }),
    notifyStudent(req.user._id, {
      title: 'Payment submitted',
      message: `Your payment (${transactionId}) for ${registration.course.title} is pending admin verification.`,
      type: 'payment', link: '/student/courses'
    })
  ]);

  res.status(201).json({ success: true, message: 'Payment submitted. It is now pending administrator verification.', payment });
});

export const myPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ student: req.user._id }).populate('course', 'title image').populate('registration', 'status paymentStatus').sort({ createdAt: -1 }).lean();
  res.json({ success: true, payments });
});

export const listPayments = asyncHandler(async (req, res) => {
  const { status = '', course = '', search = '' } = req.query;
  const { page, limit, skip } = pagination(req.query);
  const filter = {};
  if (status) filter.status = status;
  if (course) filter.course = course;
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    const matchingRegs = await Registration.find({ $or: [{ fullName: rx }, { email: rx }, { phone: rx }] }).select('_id').lean();
    filter.$or = [{ transactionId: rx }, { registration: { $in: matchingRegs.map((item) => item._id) } }];
  }
  const [items, total] = await Promise.all([
    Payment.find(filter).populate('student', 'name email phone').populate('course', 'title fees').populate('registration', 'status paymentStatus fullName').sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Payment.countDocuments(filter)
  ]);
  res.json({ success: true, items, pagination: paged(total, page, limit) });
});

export const getPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id).populate('student', 'name email phone').populate('course', 'title fees').populate('registration', 'status paymentStatus fullName phone').lean();
  if (!payment) throw new ApiError(404, 'Payment not found.');
  res.json({ success: true, payment });
});

export const approvePayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id).populate('course', 'title');
  if (!payment) throw new ApiError(404, 'Payment not found.');
  if (payment.status !== 'pending') throw new ApiError(409, `This payment has already been ${payment.status}.`);

  const registration = await Registration.findById(payment.registration);
  if (!registration) throw new ApiError(404, 'Linked registration not found.');
  if (registration.status === 'confirmed') throw new ApiError(409, 'The linked registration is already confirmed.');
  if (registration.status === 'cancelled') throw new ApiError(409, 'The linked registration was cancelled. Reopen or reject it before approving payment.');

  payment.status = 'approved';
  payment.verifiedBy = req.admin._id;
  payment.verifiedAt = new Date();
  payment.rejectionReason = '';
  await payment.save();

  registration.status = 'confirmed';
  registration.paymentStatus = 'approved';
  registration.confirmedAt = new Date();
  registration.rejectionReason = '';
  await registration.save();

  await notifyStudent(payment.student, {
    title: 'Payment approved — seat confirmed',
    message: `Your payment of ₹${payment.amount.toLocaleString('en-IN')} for ${payment.course.title} has been approved. Your registration is confirmed.`,
    type: 'payment', link: '/student'
  });

  res.json({ success: true, message: 'Payment approved and registration confirmed.', payment, registration });
});

export const rejectPayment = asyncHandler(async (req, res) => {
  const reason = String(req.body.reason || '').trim();
  if (reason.length < 3) throw new ApiError(422, 'Please provide a rejection reason (at least 3 characters).');
  const payment = await Payment.findById(req.params.id).populate('course', 'title');
  if (!payment) throw new ApiError(404, 'Payment not found.');
  if (payment.status !== 'pending') throw new ApiError(409, `This payment has already been ${payment.status}.`);

  const registration = await Registration.findById(payment.registration);
  if (!registration) throw new ApiError(404, 'Linked registration not found.');
  if (registration.status === 'confirmed') throw new ApiError(409, 'A confirmed registration cannot have its payment rejected. Cancel the registration instead if needed.');

  payment.status = 'rejected';
  payment.rejectionReason = reason;
  payment.verifiedBy = req.admin._id;
  payment.verifiedAt = new Date();
  await payment.save();

  registration.paymentStatus = 'rejected';
  registration.rejectionReason = reason;
  await registration.save();

  await notifyStudent(payment.student, {
    title: 'Payment rejected',
    message: `Your payment for ${payment.course.title} was rejected. Reason: ${reason}. Please submit a new payment with the correct transaction details.`,
    type: 'payment', link: '/student/courses'
  });

  res.json({ success: true, message: 'Payment rejected and the student has been notified.', payment, registration });
});
