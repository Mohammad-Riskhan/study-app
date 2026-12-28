import { useSQLiteContext } from 'expo-sqlite';

import { createTaskRepository } from '@/repositories/task.repository';
import type { TaskInput } from '@/types';

import { notifyWritten } from './data-changed';

/**
 * Returns a function that creates a task, or updates the one with `id`.
 * It resolves to an error message for the form, or null once saved.
 */
export function useSaveTask(id?: string) {
  const db = useSQLiteContext();

  return async (input: TaskInput): Promise<string | null> => {
    const repository = createTaskRepository(db);
    try {
      await (id ? repository.update(id, input) : repository.create(input));
      notifyWritten({ mayAsk: true });
      return null;
    } catch (error) {
      console.error(error);
      return 'Could not save the task. Please try again.';
    }
  };
}
