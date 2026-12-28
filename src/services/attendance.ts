import { CATCH_UP_MINUTES } from '@/constants/attendance';
import type { MissedClass, SlotWithSubject, TaskInput, TimetableSlot } from '@/types';
import { dateToDay, dayToDate, formatShortDate } from '@/utils/date';

import { isBusy, slotName, toMinutes } from './timetable';

/**
 * The day of the last class that has started, or null if the slot was added
 * after it ended. Self-study has no attendance.
 */
export function lastClassDay(slot: TimetableSlot, now: Date): string | null {
  if (!isBusy(slot)) return null;
  const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  day.setDate(day.getDate() - ((now.getDay() - slot.dayOfWeek + 7) % 7));
  if (at(day, slot.startTime) > now) day.setDate(day.getDate() - 7);
  return at(day, slot.endTime) > new Date(slot.createdAt) ? dateToDay(day) : null;
}

/** The timetable without classes marked as missed today, so they stop counting as busy. */
export function withoutMissedToday<T extends TimetableSlot>(
  slots: T[],
  missed: MissedClass[],
  now: Date
): T[] {
  const today = dateToDay(now);
  const missedToday = new Set(
    missed.filter(({ day }) => day === today).map(({ slotId }) => slotId)
  );
  return slots.filter(
    (slot) => slot.dayOfWeek !== now.getDay() || !missedToday.has(slot.id)
  );
}

/** A task due when the subject's next class starts, or null for a class without a subject. */
export function planCatchUp(
  slot: SlotWithSubject,
  day: string,
  slots: SlotWithSubject[],
  now: Date
): TaskInput | null {
  if (!slot.subjectId) return null;
  const missedDate = dayToDate(day);
  // The missed class may not have started yet, and it is not the next one.
  const missedEnd = at(missedDate, slot.endTime);
  const from = missedEnd > now ? missedEnd : now;
  const [due] = slots
    .filter((other) => isBusy(other) && other.subjectId === slot.subjectId)
    .map((other) => nextStart(other, from))
    .sort((a, b) => a.getTime() - b.getTime());

  return {
    subjectId: slot.subjectId,
    title: `Catch up: ${slotName(slot)}, ${formatShortDate(missedDate)}`,
    notes: '',
    dueDate: (due ?? nextStart(slot, from)).toISOString(),
    priority: 'medium',
    estimateMinutes: CATCH_UP_MINUTES,
  };
}

function nextStart(slot: TimetableSlot, from: Date): Date {
  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  day.setDate(day.getDate() + ((slot.dayOfWeek - from.getDay() + 7) % 7));
  if (at(day, slot.startTime) <= from) day.setDate(day.getDate() + 7);
  return at(day, slot.startTime);
}

function at(day: Date, time: string): Date {
  const minutes = toMinutes(time);
  return new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    Math.floor(minutes / 60),
    minutes % 60
  );
}
