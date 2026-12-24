/**
 * Pure date utility functions for Study Planner
 * All dates are handled as ISO-8601 strings or native Date instances.
 */

/**
 * Format a Date object to "Saturday, 14 Nov" (Sri Lanka / International standard)
 */
export function formatTodayDate(date: Date = new Date()): string {
  const weekday = date.toLocaleDateString(undefined, { weekday: 'long' });
  const day = date.getDate();
  const month = date.toLocaleDateString(undefined, { month: 'short' });
  return `${weekday}, ${day} ${month}`;
}

/**
 * Format an ISO date string to a human-readable date (e.g. "Nov 14, 2026")
 */
export function formatDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format an ISO date string to a human-readable time (e.g. "09:30 AM")
 */
export function formatTime(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Check if a given ISO due date is in the past (overdue)
 */
export function isOverdue(dueDateIso: string): boolean {
  if (!dueDateIso) return false;
  return new Date(dueDateIso).getTime() < Date.now();
}
