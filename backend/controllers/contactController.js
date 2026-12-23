import ContactMessage from '../models/ContactMessage.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, paged, pagination } from '../utils/query.js';
import { notifyAdmin } from '../utils/notify.js';

export const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone = '', subject, message } = req.body;
  const enquiry = await ContactMessage.create({ name: name.trim(), email: email.toLowerCase().trim(), phone: phone.trim(), subject: subject.trim(), message: message.trim() });
  await notifyAdmin({
    title: 'New contact enquiry',
    message: `${enquiry.name} asked: "${enquiry.subject}"`,
    type: 'contact', link: '/admin/messages'
  });
  res.status(201).json({ success: true, message: 'Thank you for reaching out. Our admissions team will contact you shortly.' });
});

export const listContactMessages = asyncHandler(async (req, res) => {
  const { status = '', search = '' } = req.query;
  const { page, limit, skip } = pagination(req.query);
  const filter = {};
  if (status) filter.status = status;
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { subject: rx }, { message: rx }];
  }
  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ContactMessage.countDocuments(filter)
  ]);
  res.json({ success: true, items, pagination: paged(total, page, limit) });
});

export const updateContactStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['new', 'read', 'replied'].includes(status)) throw new ApiError(422, 'Invalid message status.');
  const enquiry = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!enquiry) throw new ApiError(404, 'Contact message not found.');
  res.json({ success: true, message: 'Message status updated.', message: enquiry });
});

export const deleteContactMessage = asyncHandler(async (req, res) => {
  const enquiry = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!enquiry) throw new ApiError(404, 'Contact message not found.');
  res.json({ success: true, message: 'Contact message deleted.' });
});
