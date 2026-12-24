import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { createTaskRepository } from '@/repositories/task.repository';

import { useFocusedQuery } from './use-focused-query';
import { useTaskActions } from './use-task-actions';

/** Every task with its subject, sorted by due date. */
export function useTasks() {
  const db = useSQLiteContext();
  const load = useCallback(() => createTaskRepository(db).list(), [db]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);
  const { toggleCompleted } = useTaskActions(run);

  return {
    tasks: data ?? [],
    hasData: data !== undefined,
    error,
    isLoading,
    reload,
    toggleCompleted,
  };
}
