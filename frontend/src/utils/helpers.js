export const formatINR = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

export function formatDate(value, opts = {}) {
  if (!value) return '—';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00+05:30`) : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata', ...opts }).format(date);
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(date);
}

export function formatTime(time) {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  const hour = h % 12 || 12;
  return `${hour}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

export function todayIST() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

export const initials = (name = '') => name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('') || 'U';

export const registrationBadge = { confirmed: 'badge-green', pending: 'badge-amber', rejected: 'badge-red', cancelled: 'badge-slate' };
export const paymentBadge = { approved: 'badge-green', pending: 'badge-amber', rejected: 'badge-red', submitted: 'badge-amber' };
export const classBadge = { 'UPCOMING': 'badge-blue', 'LIVE NOW': 'badge-green', 'COMPLETED': 'badge-slate', 'CANCELLED': 'badge-red' };
export const modeBadge = { ONLINE: 'badge-blue', OFFLINE: 'badge-amber' };

export function mapsUrl(location) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location || '')}`;
}

export function statusLabel(value = '') {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}
