import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { createExamRepository } from '@/repositories/exam.repository';

import { useFocusedQuery } from './use-focused-query';

/** Every exam with its units, sorted by date. */
export function useExams() {
  const db = useSQLiteContext();
  const load = useCallback(() => createExamRepository(db).list(), [db]);
  const { data, error, isLoading, reload } = useFocusedQuery(load);

  return { exams: data ?? [], error, isLoading, reload };
}
