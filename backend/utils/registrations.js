import Course from '../models/Course.js';
import Registration from '../models/Registration.js';
import { ApiError } from './ApiError.js';
import { notifyAdmin } from './notify.js';

/**
 * Creates a new registration or re-opens a previously rejected/cancelled one.
 * A registration is never confirmed here; only an approved payment can do that.
 */
export async function createOrReopenRegistration(student, courseId, details = {}) {
  const course = await Course.findById(courseId);
  if (!course) throw new ApiError(404, 'Selected course was not found.');
  if (!course.available) throw new ApiError(400, 'This course is currently not accepting registrations.');

  const fullName = (details.fullName || student.name || '').trim();
  const email = (details.email || student.email || '').toLowerCase().trim();
  const phone = (details.phone || student.phone || '').trim();
  if (!fullName || !email || !phone) throw new ApiError(422, 'Full name, email, and phone number are required.');

  let registration = await Registration.findOne({ student: student._id, course: course._id });
  if (registration) {
    if (!['rejected', 'cancelled'].includes(registration.status)) {
      throw new ApiError(409, 'You are already registered for this course.');
    }
    registration.fullName = fullName;
    registration.email = email;
    registration.phone = phone;
    registration.status = 'pending';
    registration.paymentStatus = 'pending';
    registration.rejectionReason = '';
    registration.confirmedAt = undefined;
    await registration.save();
  } else {
    registration = await Registration.create({
      student: student._id, course: course._id, fullName, email, phone,
      status: 'pending', paymentStatus: 'pending'
    });
  }

  await notifyAdmin({
    title: 'New student registration',
    message: `${fullName} registered for ${course.title}. Payment is awaited.`,
    type: 'registration',
    link: '/admin/registrations'
  });

  return { registration, course };
}
