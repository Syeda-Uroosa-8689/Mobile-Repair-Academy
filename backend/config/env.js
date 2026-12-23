import dotenv from 'dotenv';

dotenv.config();

// In production these values MUST be provided in backend/.env.
const requiredInProduction = ['MONGO_URI', 'SESSION_SECRET'];

if (process.env.NODE_ENV === 'production') {
  for (const key of requiredInProduction) {
    if (!process.env[key]) throw new Error(`Missing required environment variable: ${key}`);
  }
  if (process.env.SESSION_SECRET.length < 32) {
    throw new Error('SESSION_SECRET must be at least 32 characters in production');
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mobile_repair_academy',
  // Mixed into the hash of every session token (see utils/sessions.js).
  sessionSecret: process.env.SESSION_SECRET || 'dev-only-session-secret-change-me',
  // How many days a student/admin stays signed in.
  sessionMaxAgeDays: Number(process.env.SESSION_MAX_AGE_DAYS) || 7,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminName: process.env.ADMIN_NAME || 'Academy Administrator'
};
