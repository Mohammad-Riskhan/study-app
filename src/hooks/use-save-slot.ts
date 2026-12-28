import { useSQLiteContext } from 'expo-sqlite';

import { createSlotRepository } from '@/repositories/slot.repository';
import type { SlotInput } from '@/types';

import { notifyWritten } from './data-changed';

/**
 * Returns a function that creates a timetable slot, or updates the one with
 * `id`. It resolves to an error message for the form, or null once saved.
 */
export function useSaveSlot(id?: string) {
  const db = useSQLiteContext();

  return async (input: SlotInput): Promise<string | null> => {
    const repository = createSlotRepository(db);
    try {
      await (id ? repository.update(id, input) : repository.create(input));
      notifyWritten({ mayAsk: true });
      return null;
    } catch (error) {
      console.error(error);
      return 'Could not save the class. Please try again.';
    }
  };
}
