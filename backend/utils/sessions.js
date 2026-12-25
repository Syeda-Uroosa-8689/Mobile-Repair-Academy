import crypto from 'crypto';
import Session from '../models/Session.js';
import { env } from '../config/env.js';

// Each role has its own cookie, so a student login and an admin login never mix.
export const COOKIE_NAMES = {
  student: 'mra_student_sid',
  admin: 'mra_admin_sid'
};

const MAX_AGE_MS = env.sessionMaxAgeDays * 24 * 60 * 60 * 1000;

// Cookie options shared by set and clear. httpOnly means JavaScript in the
// browser cannot read the cookie, which protects it from XSS attacks.
function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
    maxAge: MAX_AGE_MS
  };
}

// SESSION_SECRET is mixed in with HMAC, so changing it in .env signs everyone out.
function hashToken(token) {
  return crypto.createHmac('sha256', env.sessionSecret).update(token).digest('hex');
}

// Small cookie reader (avoiding an extra dependency for one simple task).
export function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return null;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    if (part.slice(0, index).trim() === name) {
      return decodeURIComponent(part.slice(index + 1).trim());
    }
  }
  return null;
}

/**
 * Create a new session for a signed-in account and set its HTTP-only cookie.
 * Call this only after the email + password have been checked.
 */
export async function startSession(res, role, accountId) {
  // 48 random bytes = a token that cannot be guessed.
  const token = crypto.randomBytes(48).toString('hex');
  await Session.create({
    tokenHash: hashToken(token),
    role,
    account: accountId,
    expiresAt: new Date(Date.now() + MAX_AGE_MS)
  });
  res.cookie(COOKIE_NAMES[role], token, cookieOptions());
}

/** Delete the session from MongoDB and remove the cookie from the browser. */
export async function endSession(req, res, role) {
  const token = readCookie(req, COOKIE_NAMES[role]);
  if (token) await Session.deleteOne({ tokenHash: hashToken(token), role });
  const { maxAge, ...clearOptions } = cookieOptions();
  res.clearCookie(COOKIE_NAMES[role], clearOptions);
}

/**
 * Look up the signed-in account for one role from the request cookie.
 * Returns null when there is no cookie, the session expired, or the account is gone.
 */
export async function getSessionAccount(req, role, Model) {
  const token = readCookie(req, COOKIE_NAMES[role]);
  if (!token) return null;

  const session = await Session.findOne({
    tokenHash: hashToken(token),
    role,
    expiresAt: { $gt: new Date() }
  });
  if (!session) return null;

  const account = await Model.findById(session.account);
  if (!account) {
    await Session.deleteOne({ _id: session._id });
    return null;
  }
  return account;
}

/** Remove every session for an account (used after a password change). */
export async function endAllSessions(role, accountId) {
  await Session.deleteMany({ role, account: accountId });
}
