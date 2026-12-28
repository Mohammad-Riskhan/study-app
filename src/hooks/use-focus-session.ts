import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { UNIT_ESTIMATE_MINUTES } from '@/constants/next-action';
import { createSessionRepository } from '@/repositories/session.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { createUnitRepository } from '@/repositories/unit.repository';
import type { FocusTarget, SessionOutcome, SessionWithNames } from '@/types';
import { finishSession, setItemDone } from '@/use-cases/finish-session';

import { notifyWritten } from './data-changed';
import { useFocusedQuery } from './use-focused-query';
import { useUndo } from './use-undo';

/** The running session, or the item a new one would be for. */
export function useFocusSession({ subjectId, taskId, unitId, examId }: Partial<FocusTarget>) {
  const db = useSQLiteContext();
  const sessions = useMemo(() => createSessionRepository(db), [db]);
  const offerUndo = useUndo();

  const load = useCallback(async () => {
    const running = await sessions.findRunning();
    if (running || !subjectId) return { running, item: null };

    const [subject, task, units] = await Promise.all([
      createSubjectRepository(db).findById(subjectId),
      taskId ? createTaskRepository(db).findById(taskId) : null,
      unitId ? createUnitRepository(db).listBySubject(subjectId) : [],
    ]);
    const unit = units.find(({ id }) => id === unitId);
    const title = task?.title ?? unit?.name;
    if (!subject || !title) return { running, item: null };
    return {
      running,
      item: {
        title,
        subjectName: subject.name,
        estimateMinutes: task?.estimateMinutes ?? UNIT_ESTIMATE_MINUTES,
      },
    };
  }, [db, sessions, subjectId, taskId, unitId]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);

  return {
    running: data?.running ?? null,
    item: data?.item ?? null,
    error,
    isLoading,
    reload,

    async start(minutes: number): Promise<void> {
      if (!subjectId) return;
      const target = {
        subjectId,
        taskId: taskId ?? null,
        unitId: unitId ?? null,
        examId: examId ?? null,
      };
      // The end of a session is announced with a notification.
      if (await run(() => sessions.start(target, minutes))) notifyWritten({ mayAsk: true });
    },

    /** Resolves to true once saved. */
    async finish(session: SessionWithNames, outcome: SessionOutcome): Promise<boolean> {
      const isSaved = await run(
        () => finishSession(db, session, outcome, new Date()),
        outcome === 'more'
      );
      if (isSaved && outcome === 'done' && (session.taskId || session.examId)) {
        offerUndo({
          message: `Finished "${session.title}"`,
          undo: () => setItemDone(db, session, false),
        });
      }
      return isSaved;
    },
  };
}
