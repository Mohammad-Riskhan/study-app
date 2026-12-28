import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { createMissedClassRepository } from '@/repositories/missed-class.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { slotName } from '@/services/timetable';
import type { SlotWithSubject } from '@/types';
import { dateToDay } from '@/utils/date';

import { useAttendanceActions } from './use-attendance-actions';
import { useFocusedQuery } from './use-focused-query';
import { useUndo } from './use-undo';

/** Covers the latest class of every weekly slot. */
const MISSED_DAYS = 7;

/** The whole weekly timetable in order, and the classes missed lately. */
export function useSlots() {
  const db = useSQLiteContext();
  const repository = useMemo(() => createSlotRepository(db), [db]);
  const load = useCallback(async () => {
    const since = new Date();
    since.setDate(since.getDate() - MISSED_DAYS);
    const [slots, missed] = await Promise.all([
      repository.list(),
      createMissedClassRepository(db).listSince(dateToDay(since)),
    ]);
    return { slots, missed };
  }, [db, repository]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);
  const offerUndo = useUndo();
  const { markMissed, markAttended } = useAttendanceActions(run);
  const missed = data?.missed ?? [];

  /** Resolves to true once deleted. */
  const remove = async (slot: SlotWithSubject): Promise<boolean> => {
    const isRemoved = await run(() => repository.remove(slot.id), false);
    if (isRemoved) {
      const itsMissed = missed.filter(({ slotId }) => slotId === slot.id);
      offerUndo({
        message: `Deleted "${slotName(slot)}"`,
        undo: async () => {
          await repository.restore(slot);
          for (const item of itsMissed) await createMissedClassRepository(db).create(item);
        },
      });
    }
    return isRemoved;
  };

  return {
    slots: data?.slots ?? [],
    missed,
    error,
    isLoading,
    reload,
    remove,
    markMissed,
    markAttended,
  };
}
