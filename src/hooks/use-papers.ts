import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { createPaperRepository } from '@/repositories/paper.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';

import { useFocusedQuery } from './use-focused-query';

/** A subject and its papers, oldest first. `subject` is null if it does not exist. */
export function usePapers(subjectId: string) {
  const db = useSQLiteContext();
  const load = useCallback(async () => {
    const [subject, papers] = await Promise.all([
      createSubjectRepository(db).findById(subjectId),
      createPaperRepository(db).listBySubject(subjectId),
    ]);
    return { subject, papers };
  }, [db, subjectId]);
  const { data, error, isLoading, reload } = useFocusedQuery(load);

  return { subject: data?.subject ?? null, papers: data?.papers ?? [], error, isLoading, reload };
}
