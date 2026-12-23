import User from '../models/User.js';
import Admin from '../models/Admin.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getSessionAccount } from '../utils/sessions.js';

/**
 * Reads the HTTP-only session cookies and loads the signed-in student and/or
 * admin from MongoDB into req.user and req.admin.
 *
 * Student and admin sessions are stored separately, so the two logins never
 * interfere with each other. `protect` only checks that at least one of them
 * is signed in; `requireStudent` / `requireAdmin` enforce the role.
 */
export const protect = asyncHandler(async (req, _res, next) => {
  const [user, admin] = await Promise.all([
    getSessionAccount(req, 'student', User),
    getSessionAccount(req, 'admin', Admin)
  ]);

  if (user) {
    if (!user.isActive) throw new ApiError(403, 'Your account has been deactivated. Please contact the academy.');
    req.user = user;
  }
  if (admin) req.admin = admin;

  if (!req.user && !req.admin) {
    throw new ApiError(401, 'Authentication required. Please sign in.');
  }
  next();
});

/** Only a signed-in student may continue. */
export function requireStudent(req, _res, next) {
  if (!req.user) return next(new ApiError(403, 'Student access only.'));
  req.authType = 'student';
  next();
}

/** Only a signed-in admin may continue. Role is checked here on the server. */
export function requireAdmin(req, _res, next) {
  if (!req.admin) return next(new ApiError(403, 'Administrator access only.'));
  req.authType = 'admin';
  next();
}

export const studentOnly = [protect, requireStudent];
export const adminOnly = [protect, requireAdmin];

/**
 * For public pages that behave slightly differently when an admin is signed in
 * (for example, showing unavailable courses). Never blocks the request.
 */
export const optionalProtect = asyncHandler(async (req, _res, next) => {
  const admin = await getSessionAccount(req, 'admin', Admin).catch(() => null);
  if (admin) {
    req.admin = admin;
    req.authType = 'admin';
  }
  next();
});
