import type { Exam, ExamUnit } from '@/types';
import { daysBetween } from '@/utils/date';

export interface RevisionPace {
  total: number;
  revised: number;
  left: number;
  daysLeft: number;
  /** Units to revise each day to finish in time. */
  perDay: number;
  /**
   * At an even pace, at least one more unit would be done by now. Whole units
   * only, so a new exam does not count as behind straight away.
   */
  isBehind: boolean;
}

type PacedExam = Pick<Exam, 'examDate' | 'createdAt'> & { units: Pick<ExamUnit, 'isRevised'>[] };

export function getRevisionPace(exam: PacedExam, now: Date): RevisionPace {
  const total = exam.units.length;
  const revised = exam.units.filter((unit) => unit.isRevised).length;
  const left = total - revised;
  const daysLeft = Math.max(0, daysBetween(now, new Date(exam.examDate)));

  const added = new Date(exam.createdAt).getTime();
  const available = new Date(exam.examDate).getTime() - added;
  const timeUsed = available > 0 ? (now.getTime() - added) / available : 1;

  return {
    total,
    revised,
    left,
    daysLeft,
    perDay: Math.ceil(left / Math.max(1, daysLeft)),
    isBehind: left > 0 && revised < Math.floor(total * timeUsed),
  };
}

export function isPast(exam: Pick<Exam, 'examDate'>, now: Date): boolean {
  return new Date(exam.examDate).getTime() < now.getTime();
}

/** "today", "tomorrow" or "in 8 days" */
export function describeCountdown(exam: Pick<Exam, 'examDate'>, now: Date): string {
  const days = daysBetween(now, new Date(exam.examDate));
  if (days <= 0) return 'today';
  return days === 1 ? 'tomorrow' : `in ${days} days`;
}
