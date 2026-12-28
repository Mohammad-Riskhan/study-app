import type { Database } from '@/db/database';
import {
  cancelReminder,
  getPermission,
  listScheduled,
  requestPermission,
  scheduleReminder,
} from '@/platform/notifications';
import { createExamRepository } from '@/repositories/exam.repository';
import { createSessionRepository } from '@/repositories/session.repository';
import { createSettingsRepository } from '@/repositories/settings.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { compareReminders, planReminders } from '@/services/reminders';

/**
 * Makes the phone's scheduled reminders match the saved data. Safe to run at
 * any time. With `mayAsk`, it asks for permission if there is something to
 * remind about and the student has not decided yet.
 */
export async function syncReminders(db: Database, now: Date, mayAsk: boolean): Promise<void> {
  const [tasks, exams, slots, session, settings] = await Promise.all([
    createTaskRepository(db).list(),
    createExamRepository(db).list(),
    createSlotRepository(db).list(),
    createSessionRepository(db).findRunning(),
    createSettingsRepository(db).load(),
  ]);
  const wanted = planReminders(now, { tasks, exams, slots, session, settings });

  let permission = await getPermission();
  if (permission === 'can_ask' && mayAsk && wanted.length > 0) {
    permission = await requestPermission();
  }

  // Without permission nothing stays scheduled, so no old reminder can appear
  // if notifications are turned back on later.
  const { cancel, schedule } = compareReminders(
    permission === 'granted' ? wanted : [],
    await listScheduled()
  );
  for (const id of cancel) await cancelReminder(id);
  for (const reminder of schedule) await scheduleReminder(reminder);
}
