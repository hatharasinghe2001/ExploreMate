// Open-Meteo (timezone=auto) returns local times without an offset,
// e.g. "2026-11-26" or "2026-11-26T14:00". Parse them as local parts so the
// displayed day/hour is the location's, not shifted by the viewer's timezone.

function parseLocalDate(isoDate) {
  const [y, m, d] = isoDate.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

// "14:00" -> "2 PM"
export function formatHour(isoDateTime) {
  const hour = Number(isoDateTime.slice(11, 13));
  const suffix = hour < 12 ? 'AM' : 'PM';
  return `${hour % 12 || 12} ${suffix}`;
}

// "06:12" -> "6:12 AM"
export function formatTime(isoDateTime) {
  const [h, min] = isoDateTime.slice(11, 16).split(':').map(Number);
  const suffix = h < 12 ? 'AM' : 'PM';
  return `${h % 12 || 12}:${String(min).padStart(2, '0')} ${suffix}`;
}

// "2026-11-27" -> "Fri"
export function formatWeekday(isoDate) {
  return parseLocalDate(isoDate).toLocaleDateString('en-US', { weekday: 'short' });
}

// "2026-11-27" -> "Nov 27"
export function formatShortDate(isoDate) {
  return parseLocalDate(isoDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

// "2026-11-26" -> "Thursday, November 26"
export function formatLongDate(isoDate) {
  return parseLocalDate(isoDate).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}
