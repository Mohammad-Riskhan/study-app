import { formatClock, isOverdue, daysBetween } from '@/utils/date';

import type { PlanData } from './next-action';
import { describeCountdown, isPast } from './revision-pace';
import { getDaySituation, slotName } from './timetable';

/** Short facts about today: tasks due, the next class and the nearest exam. */
export function summariseDay(now: Date, { tasks, exams, slots }: PlanData): string[] {
  const facts: string[] = [];

  const due = tasks.filter(
    (task) =>
      task.completedAt === null &&
      (isOverdue(task, now) || daysBetween(now, new Date(task.dueDate)) === 0)
  ).length;
  if (due > 0) facts.push(due === 1 ? '1 task due' : `${due} tasks due`);

  const { next } = getDaySituation(now, slots);
  if (next) facts.push(`${slotName(next)} at ${formatClock(next.startTime)}`);

  const exam = exams
    .filter((candidate) => !isPast(candidate, now))
    .sort((a, b) => a.examDate.localeCompare(b.examDate))[0];
  if (exam) facts.push(`${exam.subjectName} ${exam.title} ${describeCountdown(exam, now)}`);

  return facts;
}
