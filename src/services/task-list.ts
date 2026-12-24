import type { Task } from '@/types';
import { daysBetween, isOverdue } from '@/utils/date';

export type StatusFilter = 'all' | 'pending' | 'completed';

export interface TaskSection<T extends Task = Task> {
  title: 'Overdue' | 'Today' | 'Next 7 days' | 'Later' | 'Completed';
  data: T[];
}

export function filterTasks<T extends Task>(
  tasks: T[],
  { status, subjectId }: { status: StatusFilter; subjectId: string | null }
): T[] {
  return tasks.filter(
    (task) =>
      (subjectId === null || task.subjectId === subjectId) &&
      (status === 'all' || (status === 'completed') === (task.completedAt !== null))
  );
}

/**
 * Groups tasks for display and leaves out empty groups. Pending tasks keep
 * their order; completed tasks show the most recent first.
 */
export function groupTasks<T extends Task>(tasks: T[], now: Date): TaskSection<T>[] {
  const pending = tasks.filter((task) => task.completedAt === null);
  const inGroup = (title: TaskSection['title']) =>
    pending.filter((task) => groupOf(task, now) === title);

  const sections: TaskSection<T>[] = [
    { title: 'Overdue', data: inGroup('Overdue') },
    { title: 'Today', data: inGroup('Today') },
    { title: 'Next 7 days', data: inGroup('Next 7 days') },
    { title: 'Later', data: inGroup('Later') },
    {
      title: 'Completed',
      data: tasks
        .filter((task) => task.completedAt !== null)
        .sort((a, b) => b.completedAt!.localeCompare(a.completedAt!)),
    },
  ];
  return sections.filter((section) => section.data.length > 0);
}

function groupOf(task: Task, now: Date): TaskSection['title'] {
  if (isOverdue(task, now)) return 'Overdue';
  const days = daysBetween(now, new Date(task.dueDate));
  if (days <= 0) return 'Today';
  return days <= 7 ? 'Next 7 days' : 'Later';
}
