import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { createTaskRepository } from '@/repositories/task.repository';

import { useFocusedQuery } from './use-focused-query';
import { useUndo } from './use-undo';

/** One task. `task` is null if it does not exist. */
export function useTask(id: string) {
  const db = useSQLiteContext();
  const repository = useMemo(() => createTaskRepository(db), [db]);
  const load = useCallback(() => repository.findById(id), [id, repository]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);
  const offerUndo = useUndo();
  const task = data ?? null;

  /** Resolves to true once deleted. */
  const remove = async (): Promise<boolean> => {
    if (!task) return false;
    const isRemoved = await run(() => repository.remove(id), false);
    if (isRemoved) {
      offerUndo({ message: `Deleted "${task.title}"`, undo: () => repository.restore(task) });
    }
    return isRemoved;
  };

  return { task, error, isLoading, reload, remove };
}
