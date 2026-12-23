import User from '../models/User.js';
import Course from '../models/Course.js';
import Registration from '../models/Registration.js';
import Payment from '../models/Payment.js';
import Class from '../models/Class.js';
import Notification from '../models/Notification.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getClassStatus, nowIST, toISTDateString } from '../utils/time.js';

function monthKeyIST(date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit' }).format(date);
}

function lastSixMonthsIST() {
  const today = toISTDateString();
  const [year, month] = today.split('-').map(Number);
  const months = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(year, month - 1 - offset, 1));
    months.push({ key: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`, label: d.toLocaleString('en-IN', { month: 'short', timeZone: 'UTC' }) });
  }
  return months;
}

export const dashboardStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const [
    totalStudents, totalCourses, totalRegistrations, confirmedRegistrations,
    pendingPayments, approvedPayments, rejectedPayments, paymentCount,
    revenueResult, allClasses, recentRegistrations, recentPayments, notifications
  ] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
    Registration.countDocuments(),
    Registration.countDocuments({ status: 'confirmed' }),
    Payment.countDocuments({ status: 'pending' }),
    Payment.countDocuments({ status: 'approved' }),
    Payment.countDocuments({ status: 'rejected' }),
    Payment.countDocuments(),
    Payment.aggregate([{ $match: { status: 'approved' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Class.find({ status: 'scheduled' }).populate('course', 'title').lean(),
    Registration.find().populate('student', 'name email').populate('course', 'title').sort({ createdAt: -1 }).limit(5).lean(),
    Payment.find().populate('student', 'name email').populate('course', 'title').sort({ createdAt: -1 }).limit(5).lean(),
    Notification.find({ recipientType: 'admin', recipient: null }).sort({ createdAt: -1 }).limit(6).lean()
  ]);

  const upcoming = allClasses
    .map((cls) => ({ ...cls, computedStatus: getClassStatus(cls, now) }))
    .filter((cls) => cls.computedStatus === 'UPCOMING')
    .sort((a, b) => `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`));
  const liveNow = allClasses.filter((cls) => getClassStatus(cls, now) === 'LIVE NOW').length;

  const months = lastSixMonthsIST();
  const start = new Date(`${months[0].key}-01T00:00:00+05:30`);
  const [registrationSeries, revenueSeries] = await Promise.all([
    Registration.aggregate([
      { $match: { createdAt: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'Asia/Kolkata' } }, count: { $sum: 1 } } }
    ]),
    Payment.aggregate([
      { $match: { status: 'approved', verifiedAt: { $gte: start } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$verifiedAt', timezone: 'Asia/Kolkata' } }, amount: { $sum: '$amount' } } }
    ])
  ]);
  const regMap = new Map(registrationSeries.map((row) => [row._id, row.count]));
  const revMap = new Map(revenueSeries.map((row) => [row._id, row.amount]));
  const charts = {
    registrations: months.map((m) => ({ month: m.label, registrations: regMap.get(m.key) || 0 })),
    revenue: months.map((m) => ({ month: m.label, revenue: revMap.get(m.key) || 0 })),
    paymentMix: [
      { name: 'Pending', value: pendingPayments },
      { name: 'Approved', value: approvedPayments },
      { name: 'Rejected', value: rejectedPayments }
    ]
  };

  res.json({
    success: true,
    stats: {
      totalStudents, totalCourses, totalRegistrations, confirmedRegistrations,
      pendingPayments, approvedPayments, rejectedPayments, paymentCount,
      totalRevenue: revenueResult[0]?.total || 0,
      upcomingClasses: upcoming.length,
      liveClasses: liveNow
    },
    charts,
    recentRegistrations: recentRegistrations.map((r) => ({ ...r, status: r.status })),
    recentPayments,
    upcomingClasses: upcoming.slice(0, 5).map((cls) => ({ ...cls, status: cls.computedStatus })),
    notifications,
    serverNow: nowIST()
  });
});
