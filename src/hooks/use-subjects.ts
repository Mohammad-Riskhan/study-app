import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { createSubjectRepository } from '@/repositories/subject.repository';

import { useFocusedQuery } from './use-focused-query';

/** Every subject, with unit counts, sorted by name. */
export function useSubjects() {
  const db = useSQLiteContext();
  const load = useCallback(() => createSubjectRepository(db).list(), [db]);
  const { data, error, isLoading, reload } = useFocusedQuery(load);

  return { subjects: data ?? [], error, isLoading, reload };
}
