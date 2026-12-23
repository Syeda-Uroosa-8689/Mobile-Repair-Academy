/**
 * Seeds realistic demo data. Safe to re-run: it updates existing demo records instead of duplicating them.
 * Use SEED_RESET=true to wipe all collections first (never run that against production data).
 */
import fs from 'fs/promises';
import path from 'path';
import QRCode from 'qrcode';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { uploadsDir } from '../utils/files.js';
import { toISTDateString } from '../utils/time.js';
import Admin from '../models/Admin.js';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Registration from '../models/Registration.js';
import Payment from '../models/Payment.js';
import Class from '../models/Class.js';
import Gallery from '../models/Gallery.js';
import Notification from '../models/Notification.js';
import ContactMessage from '../models/ContactMessage.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import mongoose from 'mongoose';

function addDaysIST(days) {
  return toISTDateString(new Date(Date.now() + days * 86400000));
}
function istMinutesNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === 'hour').value);
  const minute = Number(parts.find((p) => p.type === 'minute').value);
  return hour * 60 + minute;
}
function fmt(minutes) {
  const m = Math.max(0, Math.min(1439, minutes));
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

const coursesData = [
  {
    title: 'Smartphone Motherboard Repair Masterclass', slug: 'smartphone-motherboard-repair-masterclass',
    description: 'Go far beyond screen and battery swaps. Learn schematic reading, fault tracing, BGA rework, and chip-level diagnostics on real smartphone motherboards using professional lab equipment.',
    duration: '12 Weeks', fees: 24999, image: '/images/course-motherboard.jpg', level: 'Advanced', featured: true, available: true,
    syllabus: ['Mobile electronics fundamentals and safety', 'Schematic and layout diagram reading', 'Multimeter and oscilloscope diagnostics', 'Charging circuit and power rail faults', 'CPU, eMMC and BGA rework practice', 'Water damage repair and ultrasonic cleaning', 'Live fault-finding labs and assessment']
  },
  {
    title: 'Complete Mobile Repairing Diploma', slug: 'complete-mobile-repairing-diploma',
    description: 'A career-focused program covering hardware and software repair from the ground up, with daily practical labs, customer-handling skills, and a final live workshop assessment.',
    duration: '8 Weeks', fees: 14999, image: '/images/course-repair.jpg', level: 'Beginner', featured: true, available: true,
    syllabus: ['Tool handling and ESD safety', 'Disassembly of all major smartphone brands', 'Display, battery and charging port replacement', 'Soldering and SMD component work', 'Flashing, unlock basics and software tools', 'Diagnostics workflow and repair estimates', 'Customer service and shop management basics']
  },
  {
    title: 'Professional Tools & SMD Rework', slug: 'professional-tools-smd-rework',
    description: 'Build speed and precision with hot-air stations, microsoldering irons, microscopes and rework techniques. Designed for technicians who want clean, repeatable board-level repairs.',
    duration: '4 Weeks', fees: 8999, image: '/images/course-tools.jpg', level: 'Intermediate', featured: true, available: true,
    syllabus: ['Choosing and maintaining a repair workstation', 'Microsoldering and drag-soldering practice', 'Hot air rework temperature profiles', 'Jumper wires and pad reconstruction', 'Microscope-guided component replacement', 'Practice boards and quality checks']
  },
  {
    title: 'Mobile Software, Flashing & Chip Programming', slug: 'mobile-software-flashing-chip-programming',
    description: 'Master professional software recovery: flashing stock firmware, FRP and pattern lock workflows, backup/restore, and programming eMMC/UFS chips with dedicated programmers.',
    duration: '4 Weeks', fees: 9999, image: '/images/course-software.jpg', level: 'Intermediate', featured: false, available: true,
    syllabus: ['Android and iOS software architecture', 'Drivers, flashing tools and firmware selection', 'Bootloop, dead boot and recovery workflows', 'FRP and pattern lock procedures (authorized devices)', 'eMMC/UFS reading, writing and backup', 'Software repair documentation']
  },
  {
    title: 'Advanced iPhone Hardware Repair', slug: 'advanced-iphone-hardware-repair',
    description: 'Specialise in Apple hardware with boardview-guided diagnostics, Face ID and charging circuit repairs, and premium disassembly techniques for modern iPhones.',
    duration: '6 Weeks', fees: 18999, image: '/images/gallery-3.jpg', level: 'Advanced', featured: false, available: true,
    syllabus: ['iPhone architecture and boardviews', 'Screen, battery and housing procedures', 'Tristar, charging and USB circuit repair', 'Face ID and speaker/Sensor flex handling', 'Baseband and Wi-Fi fault diagnostics', 'Advanced microsoldering labs']
  }
];

async function seed() {
  await connectDB(env.mongoUri);
  console.log('Connected to MongoDB for seeding');

  if (process.env.SEED_RESET === 'true') {
    await Promise.all([Admin, User, Course, Registration, Payment, Class, Gallery, Notification, ContactMessage, WebsiteSettings].map((model) => model.deleteMany({})));
    console.log('SEED_RESET=true — existing collections were cleared.');
  }

  await fs.mkdir(uploadsDir, { recursive: true });

  // Website settings + a real scannable UPI QR image for the demo UPI ID
  let settings = await WebsiteSettings.findOne({ key: 'main' });
  if (!settings) settings = await WebsiteSettings.create({ key: 'main' });
  const demoUpi = settings.upiId || 'mobilerepairacademy@upi';
  if (!settings.qrCodeImage) {
    const qrPath = path.join(uploadsDir, 'demo-upi-qr.png');
    await QRCode.toFile(qrPath, `upi://pay?pa=${encodeURIComponent(demoUpi)}&pn=${encodeURIComponent('Mobile Repair Academy')}&cu=INR`, {
      width: 700, margin: 2, color: { dark: '#0B1F4A', light: '#FFFFFF' }, errorCorrectionLevel: 'M'
    });
    settings.qrCodeImage = '/uploads/demo-upi-qr.png';
    await settings.save();
  }
  await WebsiteSettings.updateOne({ key: 'main' }, {
    $set: {
      about: settings.about || 'Mobile Repair Academy is a specialist training institute for aspiring mobile repair technicians. Our lab-based programs are built around real customer devices, current smartphone architectures, and the diagnostic habits employers and customers expect.',
      mission: settings.mission || 'To make every student confident with a soldering iron and a multimeter — able to diagnose a fault logically, repair it cleanly, and run a trustworthy repair business.',
      vision: settings.vision || 'To become India\'s most trusted practical mobile repair academy, producing skilled technicians who raise the standard of repair quality across the industry.'
    }
  });

  // Demo admin (env credentials if supplied; otherwise a clearly-labelled local demo login)
  let admin = await Admin.findOne({});
  let demoAdminCreated = false;
  if (!admin) {
    const email = (process.env.ADMIN_EMAIL || 'admin@mobilerepairacademy.in').toLowerCase();
    const password = process.env.ADMIN_PASSWORD || 'Admin@12345';
    const name = process.env.ADMIN_NAME || 'Academy Administrator';
    admin = await new Admin({ name, email, password }).save();
    demoAdminCreated = !process.env.ADMIN_PASSWORD;
    console.log(`Admin account created: ${email}`);
    if (demoAdminCreated) console.log('DEMO ONLY admin password: Admin@12345  (change it from Admin Profile after first login)');
  }

  // Courses
  const courses = {};
  for (const data of coursesData) {
    const course = await Course.findOneAndUpdate({ slug: data.slug }, { $set: data }, { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true });
    courses[data.slug] = course;
  }
  console.log(`${Object.keys(courses).length} courses ready`);

  // Gallery
  if ((await Gallery.countDocuments()) === 0) {
    await Gallery.insertMany([
      { title: 'X-Ray Fault Inspection Lab', category: 'Workshop', image: '/images/gallery-1.jpg' },
      { title: 'Microsoldering Benches', category: 'Equipment', image: '/images/gallery-2.jpg' },
      { title: 'Board-Level Diagnostics', category: 'Training', image: '/images/gallery-3.jpg' },
      { title: 'Tool Handling Session', category: 'Equipment', image: '/images/gallery-4.jpg' },
      { title: 'Smartphone Teardown Practice', category: 'Workshop', image: '/images/gallery-5.jpg' },
      { title: 'Precision Repair Training', category: 'Training', image: '/images/gallery-6.jpg' }
    ]);
    console.log('Gallery images ready');
  }

  // Demo student with fully linked registration + payment records
  const studentEmail = 'student@mobilerepairacademy.in';
  let student = await User.findOne({ email: studentEmail });
  if (!student) {
    student = await new User({ name: 'Aarav Sharma', email: studentEmail, phone: '+91 98765 12345', password: 'Student@123' }).save();
    console.log('Demo student created: student@mobilerepairacademy.in / Student@123');
  }

  // 1) Confirmed registration + approved payment
  const motherboard = courses['smartphone-motherboard-repair-masterclass'];
  const confirmedReg = await Registration.findOneAndUpdate(
    { student: student._id, course: motherboard._id },
    { $set: { fullName: student.name, email: student.email, phone: student.phone, status: 'confirmed', paymentStatus: 'approved', confirmedAt: new Date(Date.now() - 6 * 86400000), rejectionReason: '' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  await Payment.findOneAndUpdate(
    { transactionId: 'DEMOAPPROVED001' },
    { $setOnInsert: {
      registration: confirmedReg._id, student: student._id, course: motherboard._id, amount: motherboard.fees,
      transactionId: 'DEMOAPPROVED001', screenshot: '/images/gallery-2.jpg', paymentDate: new Date(Date.now() - 7 * 86400000),
      status: 'approved', verifiedBy: admin._id, verifiedAt: new Date(Date.now() - 6 * 86400000)
    } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  // 2) Pending payment verification
  const diploma = courses['complete-mobile-repairing-diploma'];
  const pendingReg = await Registration.findOneAndUpdate(
    { student: student._id, course: diploma._id },
    { $setOnInsert: { fullName: student.name, email: student.email, phone: student.phone, status: 'pending', paymentStatus: 'submitted' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  await Payment.findOneAndUpdate(
    { transactionId: 'DEMOPENDING002' },
    { $setOnInsert: {
      registration: pendingReg._id, student: student._id, course: diploma._id, amount: diploma.fees,
      transactionId: 'DEMOPENDING002', screenshot: '/images/gallery-1.jpg', paymentDate: new Date(Date.now() - 1 * 86400000), status: 'pending'
    } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  // 2b) Second confirmed enrollment so the demo student also has upcoming online classes
  const software = courses['mobile-software-flashing-chip-programming'];
  const softwareReg = await Registration.findOneAndUpdate(
    { student: student._id, course: software._id },
    { $set: { fullName: student.name, email: student.email, phone: student.phone, status: 'confirmed', paymentStatus: 'approved', confirmedAt: new Date(Date.now() - 3 * 86400000), rejectionReason: '' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  await Payment.findOneAndUpdate(
    { transactionId: 'DEMOAPPROVED003' },
    { $setOnInsert: {
      registration: softwareReg._id, student: student._id, course: software._id, amount: software.fees,
      transactionId: 'DEMOAPPROVED003', screenshot: '/images/gallery-5.jpg', paymentDate: new Date(Date.now() - 4 * 86400000),
      status: 'approved', verifiedBy: admin._id, verifiedAt: new Date(Date.now() - 3 * 86400000)
    } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  // 3) Registration awaiting payment
  const tools = courses['professional-tools-smd-rework'];
  await Registration.findOneAndUpdate(
    { student: student._id, course: tools._id },
    { $setOnInsert: { fullName: student.name, email: student.email, phone: student.phone, status: 'pending', paymentStatus: 'pending' } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  console.log('Demo registrations and payments ready');

  // Classes (only seeded when the collection is empty so admin changes are never overwritten)
  if ((await Class.countDocuments()) === 0) {
    const nowMin = istMinutesNow();
    const liveStart = Math.max(0, nowMin - 20);
    const liveEnd = Math.min(1439, Math.max(nowMin + 60, liveStart + 60));
    await Class.insertMany([
      {
        title: 'Live Lab: Reading Charging Circuit Schematics', course: motherboard._id, description: 'Bring your multimeter! We trace a real charging fault on a Samsung board, identify shorted rails, and walk through the repair decision.',
        date: addDaysIST(0), startTime: fmt(liveStart), endTime: fmt(liveEnd), mode: 'ONLINE', meetingLink: 'https://meet.google.com/mra-demo-live', instructor: 'Rahul Verma (Senior Board Technician)', image: '/images/gallery-3.jpg'
      },
      {
        title: 'Practical: Display & Battery Replacement Clinic', course: diploma._id, description: 'Hands-on practice replacing displays and batteries across popular Android models. Bring your own toolkit; practice devices are provided.',
        date: addDaysIST(1), startTime: '10:30', endTime: '13:30', mode: 'OFFLINE', location: 'Mobile Repair Academy Lab 2, 2nd Floor, Tech Plaza, MG Road, Bengaluru 560001', instructor: 'Priya Nair', image: '/images/gallery-1.jpg'
      },
      {
        title: 'Microsoldering Drill: Jumper Wires & Pad Repair', course: tools._id, description: 'A focused bench session on fine jumper wires, lifted pads, and clean rework under the microscope.',
        date: addDaysIST(2), startTime: '14:00', endTime: '17:00', mode: 'OFFLINE', location: 'Mobile Repair Academy SMD Bench, 2nd Floor, Tech Plaza, MG Road, Bengaluru 560001', instructor: 'Rahul Verma', image: '/images/gallery-4.jpg'
      },
      {
        title: 'Online Q&A: Flashing Tools & Firmware Selection', course: courses['mobile-software-flashing-chip-programming']._id, description: 'Live troubleshooting of bootloop and dead-boot cases, with firmware selection guidelines and Q&A with the instructor.',
        date: addDaysIST(4), startTime: '19:00', endTime: '20:30', mode: 'ONLINE', meetingLink: 'https://meet.google.com/mra-demo-qa', instructor: 'Arjun Mehta', image: '/images/gallery-5.jpg'
      },
      {
        title: 'iPhone Charging Circuit Deep Dive', course: courses['advanced-iphone-hardware-repair']._id, description: 'Advanced boardview session covering Tristar, charging IC and USB data lines.',
        date: addDaysIST(7), startTime: '11:00', endTime: '14:00', mode: 'OFFLINE', location: 'Mobile Repair Academy Lab 1, 2nd Floor, Tech Plaza, MG Road, Bengaluru 560001', instructor: 'Rahul Verma'
      },
      {
        title: 'Completed: Electronics Safety & ESD Orientation', course: diploma._id, description: 'Recorded orientation covering bench safety, ESD protection, and tool care.',
        date: addDaysIST(-5), startTime: '10:00', endTime: '12:00', mode: 'OFFLINE', location: 'Mobile Repair Academy Lab 2, Tech Plaza, MG Road, Bengaluru', instructor: 'Priya Nair'
      },
      {
        title: 'Online Workshop: Water Damage Recovery (Cancelled)', course: motherboard._id, description: 'This session was cancelled by the academy; students were notified and it will be rescheduled.',
        date: addDaysIST(-2), startTime: '18:00', endTime: '19:30', mode: 'ONLINE', meetingLink: 'https://meet.google.com/mra-demo-water', instructor: 'Rahul Verma', status: 'cancelled', cancelReason: 'Instructor unwell — a new date will be announced.'
      }
    ]);
    console.log('Demo classes ready (live, upcoming online/offline, completed, cancelled)');
  }

  // Initial notifications (only when none exist)
  if ((await Notification.countDocuments()) === 0) {
    await Notification.insertMany([
      { recipientType: 'admin', recipient: null, title: 'New payment awaiting verification', message: `${student.name} submitted DEMOPENDING002 for Complete Mobile Repairing Diploma.`, type: 'payment', link: '/admin/payments' },
      { recipientType: 'admin', recipient: null, title: 'New contact enquiry', message: 'Meera Krishnan asked about weekend batch timings.', type: 'contact', link: '/admin/messages' },
      { recipientType: 'student', recipient: student._id, title: 'Welcome to Mobile Repair Academy', message: 'Your student portal is ready. Track your registration, payment and live classes here.', type: 'general', link: '/student' },
      { recipientType: 'student', recipient: student._id, title: 'Payment approved — seat confirmed', message: 'Your payment for Smartphone Motherboard Repair Masterclass has been approved. Your seat is confirmed.', type: 'payment', link: '/student' },
      { recipientType: 'student', recipient: student._id, title: 'New class scheduled', message: 'Live Lab: Reading Charging Circuit Schematics has been scheduled. Check Upcoming Classes for details.', type: 'class', link: '/student/classes' }
    ]);
  }

  if ((await ContactMessage.countDocuments()) === 0) {
    await ContactMessage.create({ name: 'Meera Krishnan', email: 'meera@example.com', phone: '+91 90000 11223', subject: 'Weekend batch timings', message: 'Do you offer weekend batches for the Complete Repairing Diploma? I am currently working full-time.', status: 'new' });
  }

  console.log('\nSeeding complete.');
  if (demoAdminCreated) console.log('Demo admin login: admin@mobilerepairacademy.in / Admin@12345 (change it after first login)');
  if (!process.env.ADMIN_PASSWORD) console.log('Demo student login: student@mobilerepairacademy.in / Student@123');
}

seed()
  .catch((error) => { console.error('Seeding failed:', error); process.exitCode = 1; })
  .finally(async () => { await mongoose.connection.close(); });
