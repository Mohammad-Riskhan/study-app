import { DEFAULT_SETTINGS } from '@/constants/settings';
import { MAX_REMINDERS } from '@/constants/reminders';
import { makeExam, makeExamUnit, makeSlot, makeTask } from '@/testing/fixtures';
import type { Reminder, SessionWithNames } from '@/types';

import {
  beforeClass,
  compareReminders,
  fingerprintOf,
  planReminders,
  type ReminderData,
} from './reminders';

/** Monday 28 December 2026, 10 AM. */
const now = new Date(2026, 11, 28, 10, 0);
const at = (day: number, hour: number, minute = 0) =>
  new Date(2026, 11, day, hour, minute).toISOString();

const plan = (data: Partial<ReminderData>) =>
  planReminders(now, {
    tasks: [],
    exams: [],
    slots: [],
    session: null,
    settings: DEFAULT_SETTINGS,
    ...data,
  });
const times = (reminders: Reminder[]) => reminders.map(({ when }) => when);
const on = (setting: Partial<ReminderData['settings']>) => ({ ...DEFAULT_SETTINGS, ...setting });

describe('task reminders', () => {
  it('come 1 day and 2 hours before', () => {
    const reminders = plan({ tasks: [makeTask({ dueDate: at(30, 17) })] });
    expect(times(reminders)).toEqual([{ at: at(29, 17) }, { at: at(30, 15) }]);
    expect(reminders[0].body).toMatch(/^Physics, due tomorrow, 5:00/);
    expect(reminders[1].body).toMatch(/^Physics, due today, 5:00/);
  });

  it('move to 8 PM instead of the night', () => {
    expect(times(plan({ tasks: [makeTask({ dueDate: at(30, 23, 59) })] }))).toEqual([
      { at: at(29, 20) },
      { at: at(30, 20) },
    ]);
    expect(times(plan({ tasks: [makeTask({ dueDate: at(31, 5) })] }))).toEqual([
      { at: at(29, 20) },
      { at: at(30, 20) },
    ]);
  });

  it('leave out times that have passed and completed tasks', () => {
    expect(times(plan({ tasks: [makeTask({ dueDate: at(28, 14) })] }))).toEqual([
      { at: at(28, 12) },
    ]);
    expect(plan({ tasks: [makeTask({ dueDate: at(30, 17), completedAt: at(28, 9) })] })).toEqual(
      []
    );
  });
});

it('counts down to an exam and says how much is left to revise', () => {
  const units = [makeExamUnit(), makeExamUnit({ unitId: 'b', isRevised: true })];
  const examDate = new Date(2027, 0, 2, 8, 30).toISOString();
  const reminders = plan({ exams: [makeExam({ examDate, units })] });
  expect(times(reminders)).toEqual([
    { at: at(30, 8, 30) },
    { at: new Date(2027, 0, 1, 8, 30).toISOString() },
  ]);
  expect(reminders.map(({ title }) => title)).toEqual([
    'Physics Term test in 3 days',
    'Physics Term test tomorrow',
  ]);
  expect(reminders[1].body).toMatch(/^Tomorrow, 8:30.*\. 1 unit left to revise$/);
});

describe('class reminders', () => {
  it('repeat weekly 15 minutes before school and tuition, once turned on', () => {
    const slots = [
      makeSlot({ location: 'Hall B' }),
      makeSlot({ id: 'study', type: 'self_study' }),
    ];
    expect(plan({ slots })).toEqual([]);
    const reminders = plan({ slots, settings: on({ classReminders: true }) });
    expect(times(reminders)).toEqual([{ dayOfWeek: 4, time: '13:45' }]);
    expect(reminders[0].body).toMatch(/^Starts at 2:00.*, Hall B$/);
  });

  it('can fall on the day before', () => {
    expect(beforeClass({ dayOfWeek: 0, startTime: '00:10' })).toEqual({
      dayOfWeek: 6,
      time: '23:55',
    });
    expect(beforeClass({ dayOfWeek: 0, startTime: '00:15' })).toEqual({
      dayOfWeek: 0,
      time: '00:00',
    });
  });
});

it('sums up each morning of the coming week that has something on it', () => {
  const reminders = plan({
    slots: [makeSlot()],
    settings: on({ morningSummary: true, morningTime: '06:30' }),
  });
  expect(times(reminders)).toEqual([{ at: at(31, 6, 30) }]);
  expect(reminders[0].body).toMatch(/^Physics tuition at 2:00/);
});

it('announces the end of the running session, whatever the settings', () => {
  const session = {
    id: 's',
    title: 'Tute',
    startedAt: at(28, 9, 50),
    plannedMinutes: 25,
  } as SessionWithNames;
  expect(times(plan({ session }))).toEqual([{ at: at(28, 10, 15) }]);
});

it('keeps the nearest reminders when there are too many', () => {
  const tasks = Array.from({ length: 50 }, (_, index) =>
    makeTask({ id: `t${index}`, dueDate: new Date(2027, 0, 60 - index, 12).toISOString() })
  );
  const slots = [makeSlot({ dayOfWeek: 1, startTime: '12:00' })];
  const reminders = plan({ tasks, slots, settings: on({ classReminders: true }) });
  expect(reminders).toHaveLength(MAX_REMINDERS);
  expect(reminders[0].id).toBe('class:slot');
  expect(reminders[1].id).toBe('task:t49:24h');
});

describe('compareReminders', () => {
  const [first, second] = plan({ tasks: [makeTask({ dueDate: at(30, 17) })] });
  const saved = (reminder: Reminder) => ({
    id: reminder.id,
    fingerprint: fingerprintOf(reminder),
  });

  it('leaves matching reminders alone', () => {
    expect(compareReminders([first, second], [saved(first), saved(second)])).toEqual({
      cancel: [],
      schedule: [],
    });
  });

  it('cancels what is no longer wanted and replaces what changed', () => {
    const renamed = { ...first, title: 'New name' };
    expect(compareReminders([renamed], [saved(first), saved(second)])).toEqual({
      cancel: [first.id, second.id],
      schedule: [renamed],
    });
  });
});
