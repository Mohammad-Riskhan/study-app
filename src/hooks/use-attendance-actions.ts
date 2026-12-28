import { useSQLiteContext } from 'expo-sqlite';

import { slotName } from '@/services/timetable';
import type { SlotWithSubject } from '@/types';
import { attendClass, missClass } from '@/use-cases/miss-class';

import { notifyWritten } from './data-changed';
import type { RunWrite } from './use-focused-query';
import { useUndo } from './use-undo';

/** Attendance changes. `run` comes from the screen's query; `day` is "YYYY-MM-DD". */
export function useAttendanceActions(run: RunWrite) {
  const db = useSQLiteContext();
  const offerUndo = useUndo();

  return {
    async markMissed(slot: SlotWithSubject, day: string) {
      if (!(await run(() => missClass(db, slot, day, new Date())))) return;
      if (slot.subjectId) notifyWritten({ mayAsk: true });
      offerUndo({
        message: slot.subjectId ? 'Added a catch-up task' : `Missed "${slotName(slot)}"`,
        undo: () => attendClass(db, slot.id, day),
      });
    },

    async markAttended(slot: SlotWithSubject, day: string) {
      await run(() => attendClass(db, slot.id, day));
    },
  };
}
