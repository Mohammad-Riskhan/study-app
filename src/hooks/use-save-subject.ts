import { useSQLiteContext } from 'expo-sqlite';

import { createSubjectRepository } from '@/repositories/subject.repository';
import type { SubjectInput } from '@/types';
import { DuplicateSubjectError } from '@/types/errors';

import { notifyWritten } from './data-changed';

/**
 * Returns a function that creates a subject, or updates the one with `id`.
 * It resolves to an error message for the form, or null once saved.
 */
export function useSaveSubject(id?: string) {
  const db = useSQLiteContext();

  return async (input: SubjectInput): Promise<string | null> => {
    const repository = createSubjectRepository(db);
    try {
      await (id ? repository.update(id, input) : repository.create(input));
      notifyWritten();
      return null;
    } catch (error) {
      if (error instanceof DuplicateSubjectError) return error.message;
      console.error(error);
      return 'Could not save the subject. Please try again.';
    }
  };
}
