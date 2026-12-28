import { useSQLiteContext } from 'expo-sqlite';

import { createPaperRepository } from '@/repositories/paper.repository';
import type { PaperInput } from '@/types';
import { logPaper } from '@/use-cases/log-paper';

import { notifyWritten } from './data-changed';

/**
 * Returns a function that logs a paper, or updates the one with `id`. It
 * resolves to an error message for the form, or null once saved.
 */
export function useSavePaper(id?: string) {
  const db = useSQLiteContext();

  return async (input: PaperInput, weakUnitIds: string[]): Promise<string | null> => {
    try {
      await (id
        ? createPaperRepository(db).update(id, input)
        : logPaper(db, input, weakUnitIds));
      notifyWritten();
      return null;
    } catch (error) {
      console.error(error);
      return 'Could not save the paper. Please try again.';
    }
  };
}
