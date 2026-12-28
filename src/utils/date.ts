import type { Task } from '@/types';

/** "Saturday, 14 Nov" */
export function formatTodayDate(date: Date): string {
  const weekday = date.toLocaleDateString(undefined, { weekday: 'long' });
  const month = date.toLocaleDateString(undefined, { month: 'short' });
  return `${weekday}, ${date.getDate()} ${month}`;
}

/** "Sat, 14 Nov" */
export function formatShortDate(date: Date): string {
  const weekday = date.toLocaleDateString(undefined, { weekday: 'short' });
  const month = date.toLocaleDateString(undefined, { month: 'short' });
  return `${weekday}, ${date.getDate()} ${month}`;
}

/** "14 Nov" */
export function formatDayAndMonth(date: Date): string {
  return `${date.getDate()} ${date.toLocaleDateString(undefined, { month: 'short' })}`;
}

/** "9:30 AM" */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/** "Today, 9:30 AM", "Tomorrow, 9:30 AM" or "Sat, 14 Nov, 9:30 AM" */
export function formatDue(dueDate: string, now: Date): string {
  const due = new Date(dueDate);
  const day = { [-1]: 'Yesterday', 0: 'Today', 1: 'Tomorrow' }[daysBetween(now, due)];
  return `${day ?? formatShortDate(due)}, ${formatTime(due)}`;
}

/** Whole calendar days from one local date to another, ignoring the time. */
export function daysBetween(from: Date, to: Date): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  // Rounded because a day is not always 24 hours where clocks change.
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

/** A pending task is overdue once its due date has passed. Completed tasks never are. */
export function isOverdue(task: Pick<Task, 'dueDate' | 'completedAt'>, now: Date): boolean {
  return task.completedAt === null && new Date(task.dueDate).getTime() < now.getTime();
}

/** 11:59 PM tomorrow, the due date a new task starts with. */
export function defaultDueDate(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 23, 59);
}

/** 8:30 AM in two weeks, the date a new exam starts with. */
export function defaultExamDate(now: Date): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14, 8, 30);
}

/** The day from one date with the time from another. */
export function combineDateAndTime(day: Date, time: Date): Date {
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    time.getHours(),
    time.getMinutes()
  );
}

/** A local date as "YYYY-MM-DD". These sort in date order. */
export function dateToDay(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Midnight at the start of a local "YYYY-MM-DD". */
export function dayToDate(day: string): Date {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

/** "14:00" as "2:00 PM" */
export function formatClock(time: string): string {
  return formatTime(clockToDate(time));
}

/** A date with the time "HH:mm". Only the time is meaningful. */
export function clockToDate(time: string): Date {
  const [hours, minutes] = time.split(':').map(Number);
  // A fixed day, so a clock change today cannot shift the time.
  return new Date(2026, 0, 1, hours, minutes);
}

/** The time of a date as "HH:mm". */
export function dateToClock(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
