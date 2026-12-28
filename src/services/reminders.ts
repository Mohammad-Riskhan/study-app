import {
  CLASS_REMINDER_MINUTES,
  EXAM_REMINDER_DAYS,
  MAX_REMINDERS,
  MORNING_SUMMARY_DAYS,
  NIGHT,
  TASK_REMINDER_HOURS,
} from '@/constants/reminders';
import type {
  ExamWithUnits,
  Reminder,
  SessionWithNames,
  Settings,
  SlotWithSubject,
  TaskWithSubject,
  TimetableSlot,
} from '@/types';
import { formatClock, formatDue } from '@/utils/date';

import { summariseDay } from './day-summary';
import { plannedEnd } from './focus';
import type { PlanData } from './next-action';
import { describeCountdown } from './revision-pace';
import { isBusy, slotName, toMinutes } from './timetable';

const DAY_MINUTES = 24 * 60;

export interface ReminderData extends PlanData {
  settings: Settings;
  session: SessionWithNames | null;
}

/**
 * Every reminder the phone should hold for the saved data, soonest first. The
 * phone is made to match this list, so nothing has to cancel its own reminders.
 */
export function planReminders(now: Date, data: ReminderData): Reminder[] {
  const { tasks, exams, slots, settings, session } = data;
  const reminders = [
    ...(session ? [sessionReminder(session)] : []),
    ...(settings.taskReminders ? tasks.flatMap(taskReminders) : []),
    ...(settings.examReminders ? exams.flatMap(examReminders) : []),
    ...(settings.classReminders ? slots.filter(isBusy).map(classReminder) : []),
    ...(settings.morningSummary ? morningSummaries(now, data) : []),
  ];
  return reminders
    .map((reminder) => ({ reminder, time: nextTime(reminder, now) }))
    .filter(({ time }) => time > now.getTime())
    .sort((a, b) => a.time - b.time)
    .slice(0, MAX_REMINDERS)
    .map(({ reminder }) => reminder);
}

/** What to change on the phone so that it holds exactly the wanted reminders. */
export function compareReminders(
  wanted: Reminder[],
  scheduled: { id: string; fingerprint: unknown }[]
): { cancel: string[]; schedule: Reminder[] } {
  const current = new Map(scheduled.map(({ id, fingerprint }) => [id, fingerprint]));
  const unchanged = new Set(
    wanted
      .filter((reminder) => current.get(reminder.id) === fingerprintOf(reminder))
      .map(({ id }) => id)
  );
  return {
    cancel: [...current.keys()].filter((id) => !unchanged.has(id)),
    schedule: wanted.filter(({ id }) => !unchanged.has(id)),
  };
}

/** Changes whenever the reminder's time or text does. */
export function fingerprintOf(reminder: Reminder): string {
  return JSON.stringify(reminder);
}

function sessionReminder(session: SessionWithNames): Reminder {
  return {
    id: `focus:${session.id}`,
    title: 'Time’s up',
    body: `How did it go with "${session.title}"?`,
    url: '/focus',
    when: { at: plannedEnd(session).toISOString() },
  };
}

function taskReminders(task: TaskWithSubject): Reminder[] {
  if (task.completedAt !== null) return [];
  return TASK_REMINDER_HOURS.map((hours) => {
    const at = avoidNight(new Date(new Date(task.dueDate).getTime() - hours * 3_600_000));
    // "due tomorrow, 5:00 PM", but "due Sat, 2 Jan, 5:00 PM"
    const due = formatDue(task.dueDate, at).replace(/^To/, 'to');
    return {
      id: `task:${task.id}:${hours}h`,
      title: task.title,
      body: `${task.subjectName}, due ${due}`,
      url: `/task/${task.id}`,
      when: { at: at.toISOString() },
    };
  });
}

function examReminders(exam: ExamWithUnits): Reminder[] {
  const left = exam.units.filter((unit) => !unit.isRevised).length;
  const units = left === 1 ? '. 1 unit left to revise' : `. ${left} units left to revise`;
  return EXAM_REMINDER_DAYS.map((days) => {
    const at = new Date(exam.examDate);
    at.setDate(at.getDate() - days);
    const sendAt = avoidNight(at);
    return {
      id: `exam:${exam.id}:${days}d`,
      title: `${exam.subjectName} ${exam.title} ${describeCountdown(exam, sendAt)}`,
      body: formatDue(exam.examDate, sendAt) + (left > 0 ? units : ''),
      url: `/exam/${exam.id}`,
      when: { at: sendAt.toISOString() },
    };
  });
}

function classReminder(slot: SlotWithSubject): Reminder {
  return {
    id: `class:${slot.id}`,
    title: slotName(slot),
    body: `Starts at ${formatClock(slot.startTime)}` + (slot.location && `, ${slot.location}`),
    url: '/timetable',
    when: beforeClass(slot),
  };
}

/** The weekly time for a class reminder, which may fall on the day before. */
export function beforeClass({
  dayOfWeek,
  startTime,
}: Pick<TimetableSlot, 'dayOfWeek' | 'startTime'>): { dayOfWeek: number; time: string } {
  const minutes = toMinutes(startTime) - CLASS_REMINDER_MINUTES;
  if (minutes >= 0) return { dayOfWeek, time: toClock(minutes) };
  return { dayOfWeek: (dayOfWeek + 6) % 7, time: toClock(minutes + DAY_MINUTES) };
}

/** Days with nothing on them are skipped. */
function morningSummaries(now: Date, data: ReminderData): Reminder[] {
  return Array.from({ length: MORNING_SUMMARY_DAYS + 1 }, (_, days) => {
    const at = atClock(now, days, data.settings.morningTime);
    return {
      id: `morning:${at.getFullYear()}-${at.getMonth() + 1}-${at.getDate()}`,
      title: 'Your day',
      body: summariseDay(at, data).join(' · '),
      url: '/',
      when: { at: at.toISOString() },
    };
  }).filter(({ body }) => body !== '');
}

function avoidNight(date: Date): Date {
  const hour = date.getHours();
  if (hour >= NIGHT.endHour && hour < NIGHT.startHour) return date;
  const evening = new Date(date);
  if (hour < NIGHT.endHour) evening.setDate(evening.getDate() - 1);
  evening.setHours(NIGHT.sendAtHour, 0, 0, 0);
  return evening;
}

function nextTime({ when }: Reminder, now: Date): number {
  if ('at' in when) return new Date(when.at).getTime();
  const days = (when.dayOfWeek - now.getDay() + 7) % 7;
  const next = atClock(now, days, when.time);
  return next > now ? next.getTime() : atClock(now, days + 7, when.time).getTime();
}

function atClock(now: Date, daysAhead: number, time: string): Date {
  const minutes = toMinutes(time);
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysAhead,
    Math.floor(minutes / 60),
    minutes % 60
  );
}

function toClock(minutes: number): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
}
