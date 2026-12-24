import { PRIORITY_POINTS, TASK_TIME_POINTS } from '@/constants/next-action';
import type { Task } from '@/types';
import { daysBetween, formatTime, isOverdue } from '@/utils/date';

export interface NextAction<T extends Task = Task> {
  task: T;
  /** Why this was chosen, for example "High priority, due tomorrow". */
  reason: string;
}

/** The task to do now, or null if every task is completed or set aside. */
export function getNextAction<T extends Task>(now: Date, tasks: T[]): NextAction<T> | null {
  const candidates = tasks
    .filter((task) => task.completedAt === null && !isSnoozed(task, now))
    .map((task) => ({ task, points: scoreTask(task, now) }))
    .sort(
      (a, b) =>
        b.points - a.points ||
        a.task.dueDate.localeCompare(b.task.dueDate) ||
        a.task.createdAt.localeCompare(b.task.createdAt)
    );

  const best = candidates[0]?.task;
  return best ? { task: best, reason: explain(best, now) } : null;
}

export function isSnoozed(task: Pick<Task, 'snoozedUntil'>, now: Date): boolean {
  return task.snoozedUntil !== null && new Date(task.snoozedUntil).getTime() > now.getTime();
}

export function scoreTask(task: Task, now: Date): number {
  return timePoints(task, now) + PRIORITY_POINTS[task.priority];
}

function timePoints(task: Task, now: Date): number {
  if (isOverdue(task, now)) return TASK_TIME_POINTS.overdue;
  const days = daysBetween(now, new Date(task.dueDate));
  if (days <= 0) return TASK_TIME_POINTS.today;
  if (days === 1) return TASK_TIME_POINTS.tomorrow;
  if (days <= 3) return TASK_TIME_POINTS.within3Days;
  if (days <= 7) return TASK_TIME_POINTS.within7Days;
  return TASK_TIME_POINTS.later;
}

function explain(task: Task, now: Date): string {
  const due = describeTimeLeft(task, now);
  return task.priority === 'high' ? `High priority, ${due}` : capitalise(due);
}

function describeTimeLeft(task: Task, now: Date): string {
  const due = new Date(task.dueDate);
  const days = daysBetween(now, due);
  if (isOverdue(task, now)) {
    if (days === 0) return `was due today at ${formatTime(due)}`;
    return days === -1 ? 'was due yesterday' : `was due ${-days} days ago`;
  }
  if (days === 0) return `due today at ${formatTime(due)}`;
  return days === 1 ? 'due tomorrow' : `due in ${days} days`;
}

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
