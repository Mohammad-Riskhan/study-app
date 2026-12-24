import { useSQLiteContext } from 'expo-sqlite';

import { createTaskRepository } from '@/repositories/task.repository';
import type { Task } from '@/types';

import { snoozeEnd, snoozeMessage } from './snooze';
import type { RunWrite } from './use-focused-query';
import { useUndo } from './use-undo';

/** Task changes that can be undone. `run` comes from the screen's query. */
export function useTaskActions(run: RunWrite) {
  const repository = createTaskRepository(useSQLiteContext());
  const offerUndo = useUndo();

  return {
    /** Completes a pending task, or reopens a completed one. */
    async toggleCompleted(task: Task) {
      const isCompleting = task.completedAt === null;
      if (await run(() => repository.setCompleted(task.id, isCompleting))) {
        offerUndo({
          message: isCompleting ? `Completed "${task.title}"` : `Reopened "${task.title}"`,
          undo: () => repository.setCompleted(task.id, !isCompleting),
        });
      }
    },

    /** "Not now": hides the task from the Now card for a while. */
    async snoozeTask(task: Task) {
      if (await run(() => repository.snooze(task.id, snoozeEnd()))) {
        offerUndo({
          message: snoozeMessage,
          undo: () => repository.snooze(task.id, task.snoozedUntil),
        });
      }
    },
  };
}
