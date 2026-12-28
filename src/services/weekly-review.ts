import type { ExamWithUnits, Paper, StudySession, Subject, TaskWithSubject } from '@/types';

import { describeCountdown, getRevisionPace, isPast } from './revision-pace';

/** Exams further away do not shape the coming week. */
const EXAM_DAYS = 14;

export interface ReviewData {
  subjects: Pick<Subject, 'id' | 'name' | 'color'>[];
  tasks: TaskWithSubject[];
  exams: ExamWithUnits[];
  sessions: StudySession[];
  papers: Paper[];
  /** Unfinished catch-up tasks for missed classes. */
  catchUps: TaskWithSubject[];
}

export interface WeeklyReview {
  /** Monday to Sunday. */
  from: Date;
  to: Date;
  tasksDone: number;
  papersDone: number;
  studyMinutes: number;
  /** Every subject, most studied first. */
  subjects: { id: string; name: string; color: string; minutes: number }[];
  /** The subject that got the least time, if the student studied and has more than one. */
  leastStudied: string | null;
  catchUps: TaskWithSubject[];
  suggestion: string;
}

export function isReviewDay(now: Date): boolean {
  return now.getDay() === 0;
}

/** Sums up the week that contains `now`. */
export function reviewWeek(now: Date, data: ReviewData): WeeklyReview {
  const { start, end } = weekOf(now);
  const isThisWeek = (date: string | null) =>
    date !== null && new Date(date) >= start && new Date(date) < end;
  const sessions = data.sessions.filter(({ startedAt }) => isThisWeek(startedAt));

  const subjects = data.subjects
    .map(({ id, name, color }) => ({
      id,
      name,
      color,
      minutes: Math.round(
        sessions
          .filter((session) => session.subjectId === id)
          .reduce((sum, session) => sum + studiedMinutes(session), 0)
      ),
    }))
    .sort((a, b) => b.minutes - a.minutes || a.name.localeCompare(b.name));
  const studyMinutes = subjects.reduce((sum, subject) => sum + subject.minutes, 0);
  const leastStudied =
    studyMinutes > 0 && subjects.length > 1 ? subjects[subjects.length - 1].name : null;

  return {
    from: start,
    to: new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1),
    tasksDone: data.tasks.filter((task) => isThisWeek(task.completedAt)).length,
    papersDone: data.papers.filter((paper) => isThisWeek(paper.doneAt)).length,
    studyMinutes,
    subjects,
    leastStudied,
    catchUps: data.catchUps,
    suggestion: suggest(now, data, leastStudied, studyMinutes),
  };
}

/** "2 h 10 min", "45 min" or "2 h" */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** One suggestion for the coming week, the most urgent first. */
function suggest(
  now: Date,
  { exams, catchUps }: ReviewData,
  leastStudied: string | null,
  studyMinutes: number
): string {
  const behind = exams
    .filter((exam) => !isPast(exam, now))
    .sort((a, b) => a.examDate.localeCompare(b.examDate))
    .map((exam) => ({ exam, pace: getRevisionPace(exam, now) }))
    .find(({ pace }) => pace.isBehind && pace.daysLeft <= EXAM_DAYS);
  if (behind) {
    const { exam, pace } = behind;
    const units = pace.perDay === 1 ? '1 unit' : `${pace.perDay} units`;
    return `Revise ${units} a day for ${exam.subjectName} ${exam.title}. It is ${describeCountdown(exam, now)}.`;
  }
  if (catchUps.length > 0) return `Start with "${catchUps[0].title}".`;
  if (leastStudied) return `Give ${leastStudied} your first focus session of the week.`;
  if (studyMinutes === 0) return 'Try one 25-minute focus session to get going.';
  return 'Keep going like this.';
}

/** From Monday, midnight, to the next Monday. */
function weekOf(now: Date): { start: Date; end: Date } {
  const monday = now.getDate() - ((now.getDay() + 6) % 7);
  return {
    start: new Date(now.getFullYear(), now.getMonth(), monday),
    end: new Date(now.getFullYear(), now.getMonth(), monday + 7),
  };
}

/** A running session does not count until it ends. */
function studiedMinutes({ startedAt, endedAt }: StudySession): number {
  if (endedAt === null) return 0;
  return (new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 60_000;
}
