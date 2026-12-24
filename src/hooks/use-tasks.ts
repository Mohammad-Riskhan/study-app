import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { SNOOZE_HOURS } from '@/constants/next-action';
import { createTaskRepository } from '@/repositories/task.repository';
import type { Task } from '@/types';

import { useFocusedQuery } from './use-focused-query';
import { useUndo } from './use-undo';

/** Every task with its subject, sorted by due date. */
export function useTasks() {
  const db = useSQLiteContext();
  const repository = useMemo(() => createTaskRepository(db), [db]);
  const load = useCallback(() => repository.list(), [repository]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);
  const offerUndo = useUndo();

  /** Completes a pending task, or reopens a completed one. */
  const toggleCompleted = async (task: Task) => {
    const isCompleting = task.completedAt === null;
    if (await run(() => repository.setCompleted(task.id, isCompleting))) {
      offerUndo({
        message: isCompleting ? `Completed "${task.title}"` : `Reopened "${task.title}"`,
        undo: () => repository.setCompleted(task.id, !isCompleting),
      });
    }
  };

  /** "Not now": hides the task from the Now card for a while. */
  const snooze = async (task: Task) => {
    const until = new Date(Date.now() + SNOOZE_HOURS * 3_600_000).toISOString();
    if (await run(() => repository.snooze(task.id, until))) {
      offerUndo({
        message: `Set aside for ${SNOOZE_HOURS} hours`,
        undo: () => repository.snooze(task.id, task.snoozedUntil),
      });
    }
  };

  return { tasks: data ?? [], hasData: data !== undefined, error, isLoading, reload, toggleCompleted, snooze };
}
