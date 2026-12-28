import { useSQLiteContext } from 'expo-sqlite';

import { createExamRepository } from '@/repositories/exam.repository';
import type { ExamInput } from '@/types';

import { notifyWritten } from './data-changed';

/**
 * Returns a function that creates an exam, or updates the one with `id`.
 * It resolves to an error message for the form, or null once saved.
 */
export function useSaveExam(id?: string) {
  const db = useSQLiteContext();

  return async (input: ExamInput): Promise<string | null> => {
    const repository = createExamRepository(db);
    try {
      await (id ? repository.update(id, input) : repository.create(input));
      notifyWritten({ mayAsk: true });
      return null;
    } catch (error) {
      console.error(error);
      return 'Could not save the exam. Please try again.';
    }
  };
}
