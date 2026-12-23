import User from '../models/User.js';
import Registration from '../models/Registration.js';
import Payment from '../models/Payment.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { escapeRegex, paged, pagination } from '../utils/query.js';

export const listStudents = asyncHandler(async (req, res) => {
  const { search = '', status = '' } = req.query;
  const { page, limit, skip } = pagination(req.query);
  const filter = {};
  if (search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;

  const [students, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter)
  ]);

  const ids = students.map((student) => student._id);
  const [regCounts, spend] = await Promise.all([
    Registration.aggregate([
      { $match: { student: { $in: ids } } },
      { $group: { _id: '$student', registrations: { $sum: 1 }, confirmed: { $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] } } } }
    ]),
    Payment.aggregate([
      { $match: { student: { $in: ids }, status: 'approved' } },
      { $group: { _id: '$student', totalPaid: { $sum: '$amount' } } }
    ])
  ]);
  const regMap = new Map(regCounts.map((row) => [String(row._id), row]));
  const spendMap = new Map(spend.map((row) => [String(row._id), row.totalPaid]));

  const items = students.map((student) => ({
    ...student,
    registrations: regMap.get(String(student._id))?.registrations || 0,
    confirmedCourses: regMap.get(String(student._id))?.confirmed || 0,
    totalPaid: spendMap.get(String(student._id)) || 0
  }));

  res.json({ success: true, items, pagination: paged(total, page, limit) });
});

export const getStudent = asyncHandler(async (req, res) => {
  const student = await User.findById(req.params.id).lean();
  if (!student) throw new ApiError(404, 'Student not found.');
  const [registrations, payments] = await Promise.all([
    Registration.find({ student: student._id }).populate('course', 'title fees duration image').sort({ createdAt: -1 }).lean(),
    Payment.find({ student: student._id }).populate('course', 'title').populate('registration', 'status paymentStatus').sort({ createdAt: -1 }).lean()
  ]);
  res.json({ success: true, student, registrations, payments });
});

export const setStudentStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') throw new ApiError(422, 'isActive must be true or false.');
  const student = await User.findByIdAndUpdate(req.params.id, { isActive }, { new: true });
  if (!student) throw new ApiError(404, 'Student not found.');
  res.json({ success: true, message: `Student account ${isActive ? 'activated' : 'deactivated'}.`, student: student.toJSON() });
});
