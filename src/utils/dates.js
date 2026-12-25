/** "2025-10" as "October 2025" (or "Oct 2025" with 'short'), and "Present" as "now". */
export const monthYear = (value, month = 'long') =>
  value === 'Present' ? 'now' : new Date(`${value}-15`).toLocaleDateString('en-US', { month, year: 'numeric' });

/** How many months a job covers, counting the first and the last. */
export function monthsIn(duration) {
  const [from, to] = duration.split(' — ').map((value) => (value === 'Present' ? new Date() : new Date(`${value}-15`)));
  return (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth() + 1;
}

/** "2025-10 — 2026-05" as "October 2025 to May 2026". */
export const dateRange = (duration, month) => duration.split(' — ').map((value) => monthYear(value, month)).join(' to ');
