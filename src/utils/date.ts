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
