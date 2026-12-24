import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { createExamRepository } from '@/repositories/exam.repository';

import { useExamActions } from './use-exam-actions';
import { useFocusedQuery } from './use-focused-query';
import { useUndo } from './use-undo';

/** One exam and its units. `exam` is null if it does not exist. */
export function useExam(id: string) {
  const db = useSQLiteContext();
  const repository = useMemo(() => createExamRepository(db), [db]);
  const load = useCallback(() => repository.findById(id), [id, repository]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);
  const { toggleRevised } = useExamActions(run);
  const offerUndo = useUndo();
  const exam = data ?? null;

  /** Resolves to true once deleted. */
  const remove = async (): Promise<boolean> => {
    if (!exam) return false;
    const isRemoved = await run(() => repository.remove(id), false);
    if (isRemoved) {
      offerUndo({ message: `Deleted "${exam.title}"`, undo: () => repository.restore(exam) });
    }
    return isRemoved;
  };

  return { exam, error, isLoading, reload, toggleRevised, remove };
}
