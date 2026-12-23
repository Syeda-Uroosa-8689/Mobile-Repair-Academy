/**
 * Create the first administrator securely:
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='StrongPass123' ADMIN_NAME='Your Name' npm run seed:admin
 * The password is hashed with bcrypt before it reaches MongoDB. Nothing is stored in source code.
 */
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import Admin from '../models/Admin.js';
import mongoose from 'mongoose';

async function run() {
  const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || '');
  const name = String(process.env.ADMIN_NAME || 'Academy Administrator').trim();

  if (!email || !password) {
    console.error('ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.');
    console.error("Example: ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='StrongPass123' npm run seed:admin");
    process.exitCode = 1;
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    console.error('ADMIN_EMAIL must be a valid email address.');
    process.exitCode = 1;
    return;
  }
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    console.error('ADMIN_PASSWORD must be at least 8 characters and include a letter and a number.');
    process.exitCode = 1;
    return;
  }

  await connectDB(env.mongoUri);
  const existing = await Admin.findOne({ email });
  if (existing) {
    console.log(`An administrator with ${email} already exists. No changes were made.`);
    return;
  }
  const admin = await new Admin({ name, email, password }).save();
  console.log(`Administrator created: ${admin.email} (password stored as a bcrypt hash).`);
}

run()
  .catch((error) => { console.error('Could not create administrator:', error.message); process.exitCode = 1; })
  .finally(async () => { await mongoose.connection.close(); });
