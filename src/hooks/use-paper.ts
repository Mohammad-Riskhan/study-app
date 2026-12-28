import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { createPaperRepository } from '@/repositories/paper.repository';
import { paperName } from '@/services/papers';

import { useFocusedQuery } from './use-focused-query';
import { useUndo } from './use-undo';

/** One logged paper. `paper` is null if it does not exist. */
export function usePaper(id: string) {
  const db = useSQLiteContext();
  const repository = useMemo(() => createPaperRepository(db), [db]);
  const load = useCallback(() => repository.findById(id), [id, repository]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);
  const offerUndo = useUndo();
  const paper = data ?? null;

  /** Resolves to true once deleted. */
  const remove = async (): Promise<boolean> => {
    if (!paper) return false;
    const isRemoved = await run(() => repository.remove(id), false);
    if (isRemoved) {
      offerUndo({
        message: `Deleted "${paperName(paper)}"`,
        undo: () => repository.restore(paper),
      });
    }
    return isRemoved;
  };

  return { paper, error, isLoading, reload, remove };
}
