import { MIN_SESSION_MINUTES, SESSION_MINUTES } from '@/constants/focus';
import type { StudySession } from '@/types';

type Timed = Pick<StudySession, 'startedAt' | 'plannedMinutes'>;

/** When the planned time is up. */
export function plannedEnd({ startedAt, plannedMinutes }: Timed): Date {
  return new Date(new Date(startedAt).getTime() + plannedMinutes * 60_000);
}

/** Seconds until the planned end, never below zero. */
export function secondsLeft(session: Timed, now: Date): number {
  // A clock set back must not add time to the session.
  const left = Math.ceil((plannedEnd(session).getTime() - now.getTime()) / 1000);
  return Math.min(session.plannedMinutes * 60, Math.max(0, left));
}

/**
 * When the session counts as ended if the student stops it now. Time after the
 * planned end is not studying: the phone may have been put away for hours.
 */
export function sessionEnd(session: Timed, now: Date): Date {
  const start = new Date(session.startedAt).getTime();
  const end = Math.min(now.getTime(), plannedEnd(session).getTime());
  return new Date(Math.max(start, end));
}

export function isWorthKeeping(session: Timed, now: Date): boolean {
  const studied = sessionEnd(session, now).getTime() - new Date(session.startedAt).getTime();
  return studied >= MIN_SESSION_MINUTES * 60_000;
}

/** The shortest session that covers the estimate, or the longest one. */
export function suggestLength(estimateMinutes: number): number {
  return (
    SESSION_MINUTES.find((minutes) => minutes >= estimateMinutes) ??
    SESSION_MINUTES[SESSION_MINUTES.length - 1]
  );
}

/** 754 as "12:34" */
export function formatCountdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
