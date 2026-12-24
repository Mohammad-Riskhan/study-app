import {
  BEHIND_PLAN_POINTS,
  CLASS_SOON_MINUTES,
  EXAM_TIME_POINTS,
  FITS_FREE_TIME_POINTS,
  PRIORITY_POINTS,
  STUDY_SLOT_POINTS,
  TASK_TIME_POINTS,
  UNIT_ESTIMATE_MINUTES,
} from '@/constants/next-action';
import type { ExamUnit, ExamWithUnits, SlotWithSubject, Task, TaskWithSubject } from '@/types';
import { daysBetween, formatClock, formatTime, isOverdue } from '@/utils/date';

import { describeCountdown, getRevisionPace, isPast } from './revision-pace';
import { type DaySituation, getDaySituation } from './timetable';

export interface PlanData {
  tasks: TaskWithSubject[];
  exams: ExamWithUnits[];
  slots: SlotWithSubject[];
}

/** `reason` says why it was chosen, for example "High priority, due tomorrow". */
export type NextAction =
  | { kind: 'class'; slot: SlotWithSubject; reason: string }
  | { kind: 'task'; task: TaskWithSubject; reason: string }
  | { kind: 'unit'; unit: ExamUnit; exam: ExamWithUnits; reason: string };

interface Candidate {
  action: NextAction;
  points: number;
  deadline: string;
  createdAt: string;
}

const CONFIDENCE_ORDER = { weak: 0, okay: 1, strong: 2 } as const;

/** What to do now, or null if there is nothing left or everything is set aside. */
export function getNextAction(now: Date, { tasks, exams, slots }: PlanData): NextAction | null {
  const situation = getDaySituation(now, slots);
  const { current, next, freeMinutes } = situation;

  if (current) {
    return { kind: 'class', slot: current, reason: `Now, until ${formatClock(current.endTime)}` };
  }
  if (next && freeMinutes !== null && freeMinutes <= CLASS_SOON_MINUTES) {
    return { kind: 'class', slot: next, reason: `Starts at ${formatClock(next.startTime)}` };
  }

  const candidates = [
    ...tasks
      .filter((task) => task.completedAt === null && !isSnoozed(task, now))
      .map((task) => taskCandidate(task, now, situation)),
    ...exams.flatMap((exam) => unitCandidate(exam, now, situation) ?? []),
  ].sort(
    (a, b) =>
      b.points - a.points ||
      a.deadline.localeCompare(b.deadline) ||
      a.createdAt.localeCompare(b.createdAt)
  );
  return candidates[0]?.action ?? null;
}

export function isSnoozed(item: { snoozedUntil: string | null }, now: Date): boolean {
  return item.snoozedUntil !== null && new Date(item.snoozedUntil).getTime() > now.getTime();
}

function taskCandidate(
  task: TaskWithSubject,
  now: Date,
  situation: DaySituation<SlotWithSubject>
): Candidate {
  return {
    action: {
      kind: 'task',
      task,
      reason: explainTask(task, now) + explainFreeTime(task.estimateMinutes, situation),
    },
    points: scoreTask(task, now, situation),
    deadline: task.dueDate,
    createdAt: task.createdAt,
  };
}

/** The exam's best unit to revise: weak ones first, then syllabus order. */
function unitCandidate(
  exam: ExamWithUnits,
  now: Date,
  situation: DaySituation<SlotWithSubject>
): Candidate | null {
  if (isPast(exam, now)) return null;
  const [unit] = exam.units
    .filter((candidate) => !candidate.isRevised && !isSnoozed(candidate, now))
    .sort(
      (a, b) =>
        CONFIDENCE_ORDER[a.confidence] - CONFIDENCE_ORDER[b.confidence] || a.position - b.position
    );
  if (!unit) return null;

  const { isBehind } = getRevisionPace(exam, now);
  const reason =
    `${exam.title} ${describeCountdown(exam, now)}` +
    (isBehind ? ', and you’re behind on revision' : explainFreeTime(UNIT_ESTIMATE_MINUTES, situation));
  return {
    action: { kind: 'unit', unit, exam, reason },
    points: scoreExamUnit(exam, now, situation),
    deadline: exam.examDate,
    createdAt: exam.createdAt,
  };
}

export function scoreTask(
  task: Task,
  now: Date,
  situation: Pick<DaySituation<unknown>, 'freeMinutes' | 'studySubjectId'>
): number {
  return (
    taskTimePoints(task, now) +
    PRIORITY_POINTS[task.priority] +
    situationPoints(task.subjectId, task.estimateMinutes, situation)
  );
}

export function scoreExamUnit(
  exam: ExamWithUnits,
  now: Date,
  situation: Pick<DaySituation<unknown>, 'freeMinutes' | 'studySubjectId'>
): number {
  return (
    examTimePoints(exam, now) +
    (getRevisionPace(exam, now).isBehind ? BEHIND_PLAN_POINTS : 0) +
    situationPoints(exam.subjectId, UNIT_ESTIMATE_MINUTES, situation)
  );
}

function situationPoints(
  subjectId: string,
  estimateMinutes: number,
  { freeMinutes, studySubjectId }: Pick<DaySituation<unknown>, 'freeMinutes' | 'studySubjectId'>
): number {
  // With no class left today everything fits, so the bonus would change nothing.
  const fits = freeMinutes !== null && estimateMinutes <= freeMinutes;
  return (
    (fits ? FITS_FREE_TIME_POINTS : 0) + (subjectId === studySubjectId ? STUDY_SLOT_POINTS : 0)
  );
}

function taskTimePoints(task: Task, now: Date): number {
  if (isOverdue(task, now)) return TASK_TIME_POINTS.overdue;
  const days = daysBetween(now, new Date(task.dueDate));
  if (days <= 0) return TASK_TIME_POINTS.today;
  if (days === 1) return TASK_TIME_POINTS.tomorrow;
  if (days <= 3) return TASK_TIME_POINTS.within3Days;
  if (days <= 7) return TASK_TIME_POINTS.within7Days;
  return TASK_TIME_POINTS.later;
}

function examTimePoints(exam: ExamWithUnits, now: Date): number {
  const days = daysBetween(now, new Date(exam.examDate));
  if (days <= 1) return EXAM_TIME_POINTS.within1Day;
  if (days <= 3) return EXAM_TIME_POINTS.within3Days;
  if (days <= 7) return EXAM_TIME_POINTS.within7Days;
  if (days <= 14) return EXAM_TIME_POINTS.within14Days;
  return EXAM_TIME_POINTS.later;
}

function explainFreeTime(
  estimateMinutes: number,
  { next, freeMinutes }: DaySituation<SlotWithSubject>
): string {
  if (!next || freeMinutes === null || estimateMinutes > freeMinutes) return '';
  return `, and you’re free until ${formatClock(next.startTime)}`;
}

function explainTask(task: Task, now: Date): string {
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
