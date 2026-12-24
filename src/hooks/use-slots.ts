import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { createSlotRepository } from '@/repositories/slot.repository';
import { slotName } from '@/services/timetable';
import type { SlotWithSubject } from '@/types';

import { useFocusedQuery } from './use-focused-query';
import { useUndo } from './use-undo';

/** The whole weekly timetable, in order. */
export function useSlots() {
  const db = useSQLiteContext();
  const repository = useMemo(() => createSlotRepository(db), [db]);
  const load = useCallback(() => repository.list(), [repository]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);
  const offerUndo = useUndo();

  /** Resolves to true once deleted. */
  const remove = async (slot: SlotWithSubject): Promise<boolean> => {
    const isRemoved = await run(() => repository.remove(slot.id), false);
    if (isRemoved) {
      offerUndo({ message: `Deleted "${slotName(slot)}"`, undo: () => repository.restore(slot) });
    }
    return isRemoved;
  };

  return { slots: data ?? [], error, isLoading, reload, remove };
}
