const IST_OFFSET_MINUTES = 330;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidDateString(value) {
  return typeof value === 'string' && DATE_RE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00+05:30`));
}

export function isValidTimeString(value) {
  return typeof value === 'string' && TIME_RE.test(value);
}

/** Convert an IST calendar date + time into an absolute instant. */
export function istDateTimeToDate(date, time = '00:00') {
  if (!isValidDateString(date) || !isValidTimeString(time)) return null;
  return new Date(`${date}T${time}:00+05:30`);
}

export function toISTDateString(date = new Date()) {
  return new Date(date.getTime() + IST_OFFSET_MINUTES * 60000).toISOString().slice(0, 10);
}

export function nowIST() {
  const now = new Date();
  return { iso: now.toISOString(), date: toISTDateString(now), epoch: now.getTime() };
}

/** Status is always derived from server time, never trusted from the client. */
export function getClassStatus(cls, now = new Date()) {
  if (cls.status === 'cancelled') return 'CANCELLED';
  const start = istDateTimeToDate(cls.date, cls.startTime);
  const end = istDateTimeToDate(cls.date, cls.endTime);
  if (!start || !end) return 'UPCOMING';
  if (now < start) return 'UPCOMING';
  if (now <= end) return 'LIVE NOW';
  return 'COMPLETED';
}
