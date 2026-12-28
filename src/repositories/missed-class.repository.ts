import type { Database } from '@/db/database';
import type { MissedClass } from '@/types';

import { defaultStamp, type Stamp } from './stamp';

interface MissedClassRow {
  id: string;
  slot_id: string;
  day: string;
  task_id: string | null;
  created_at: string;
  updated_at: string;
}

export function createMissedClassRepository(db: Database, stamp: Stamp = defaultStamp) {
  return {
    /** Classes missed on this day or later. `day` is "YYYY-MM-DD". */
    async listSince(day: string): Promise<MissedClass[]> {
      const rows = await db.getAllAsync<MissedClassRow>(
        'SELECT * FROM missed_classes WHERE day >= ? ORDER BY day',
        day
      );
      return rows.map(toMissedClass);
    },

    async find(slotId: string, day: string): Promise<MissedClass | null> {
      const row = await db.getFirstAsync<MissedClassRow>(
        'SELECT * FROM missed_classes WHERE slot_id = ? AND day = ?',
        slotId,
        day
      );
      return row ? toMissedClass(row) : null;
    },

    async create({ slotId, day, taskId }: Omit<MissedClass, 'id'>): Promise<void> {
      const now = stamp.now();
      await db.runAsync(
        `INSERT INTO missed_classes (id, slot_id, day, task_id, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        stamp.newId(),
        slotId,
        day,
        taskId,
        now,
        now
      );
    },

    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM missed_classes WHERE id = ?', id);
    },
  };
}

function toMissedClass(row: MissedClassRow): MissedClass {
  return { id: row.id, slotId: row.slot_id, day: row.day, taskId: row.task_id };
}
