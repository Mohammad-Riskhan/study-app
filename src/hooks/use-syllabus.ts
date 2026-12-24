import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { createSubjectRepository } from '@/repositories/subject.repository';
import { createUnitRepository } from '@/repositories/unit.repository';

import { useFocusedQuery } from './use-focused-query';

/** Every subject and every unit, for forms that choose from both. */
export function useSyllabus() {
  const db = useSQLiteContext();
  const load = useCallback(async () => {
    const [subjects, units] = await Promise.all([
      createSubjectRepository(db).list(),
      createUnitRepository(db).listAll(),
    ]);
    return { subjects, units };
  }, [db]);
  const { data, error, isLoading, reload } = useFocusedQuery(load);

  return { subjects: data?.subjects ?? [], units: data?.units ?? [], error, isLoading, reload };
}
