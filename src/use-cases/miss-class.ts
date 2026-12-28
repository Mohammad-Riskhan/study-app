import type { Database } from '@/db/database';
import { createMissedClassRepository } from '@/repositories/missed-class.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { planCatchUp } from '@/services/attendance';
import type { SlotWithSubject } from '@/types';

/** Records a missed class and adds a catch-up task if the class has a subject. */
export async function missClass(
  db: Database,
  slot: SlotWithSubject,
  day: string,
  now: Date
): Promise<void> {
  const catchUp = planCatchUp(slot, day, await createSlotRepository(db).list(), now);
  await db.withTransactionAsync(async () => {
    const taskId = catchUp ? await createTaskRepository(db).create(catchUp) : null;
    await createMissedClassRepository(db).create({ slotId: slot.id, day, taskId });
  });
}

/** Takes back a missed class, with its catch-up task unless that is already done. */
export async function attendClass(db: Database, slotId: string, day: string): Promise<void> {
  const missedClasses = createMissedClassRepository(db);
  const tasks = createTaskRepository(db);
  const missed = await missedClasses.find(slotId, day);
  if (!missed) return;
  const task = missed.taskId ? await tasks.findById(missed.taskId) : null;
  await db.withTransactionAsync(async () => {
    await missedClasses.remove(missed.id);
    if (task && task.completedAt === null) await tasks.remove(task.id);
  });
}
