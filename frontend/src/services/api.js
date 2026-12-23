import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL || '/api';
const API_ORIGIN = /^https?:\/\//i.test(API_BASE) ? new URL(API_BASE).origin : '';

export function mediaUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith('/uploads')) return `${API_ORIGIN}${path}`;
  return path;
}

// Both clients talk to the same backend. Login is kept in HTTP-only cookies
// (mra_student_sid for students, mra_admin_sid for admins) that the browser
// sends automatically — no token is stored in localStorage and no
// Authorization header is needed. `withCredentials` makes sure cookies are
// also sent when VITE_API_URL points to a different domain.
function createClient() {
  return axios.create({ baseURL: API_BASE, timeout: 30000, withCredentials: true });
}

export const api = createClient();      // uses the student session cookie
export const adminApi = createClient(); // uses the admin session cookie

export function apiError(error) {
  const data = error?.response?.data;
  if (data?.details?.length) return data.details[0].message;
  return data?.message || error?.message || 'Something went wrong. Please try again.';
}
