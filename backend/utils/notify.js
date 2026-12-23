import Notification from '../models/Notification.js';

export function notifyAdmin({ title, message, type = 'general', link = '' }) {
  return Notification.create({ recipientType: 'admin', recipient: null, title, message, type, link });
}

export function notifyStudent(studentId, { title, message, type = 'general', link = '' }) {
  if (!studentId) return Promise.resolve(null);
  return Notification.create({ recipientType: 'student', recipient: studentId, title, message, type, link });
}

export async function notifyCourseStudents(courseId, payload) {
  const Registration = (await import('../models/Registration.js')).default;
  const registrations = await Registration.find({ course: courseId, status: 'confirmed' }).select('student').lean();
  if (!registrations.length) return;
  await Notification.insertMany(registrations.map((item) => ({
    recipientType: 'student',
    recipient: item.student,
    ...payload
  })));
}
