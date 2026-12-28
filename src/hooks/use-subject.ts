import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo } from 'react';

import { createSubjectRepository } from '@/repositories/subject.repository';
import { createUnitRepository } from '@/repositories/unit.repository';
import type { UnitConfidence } from '@/types';

import { useFocusedQuery } from './use-focused-query';

/** One subject and its units. `subject` is null if it does not exist. */
export function useSubject(id: string) {
  const db = useSQLiteContext();
  const subjects = useMemo(() => createSubjectRepository(db), [db]);
  const unitRepository = useMemo(() => createUnitRepository(db), [db]);

  const load = useCallback(async () => {
    const [subject, units, contents] = await Promise.all([
      subjects.findById(id),
      unitRepository.listBySubject(id),
      subjects.countContents(id),
    ]);
    return { subject, units, contents };
  }, [id, subjects, unitRepository]);

  const { data, error, isLoading, reload, run } = useFocusedQuery(load);

  return {
    subject: data?.subject ?? null,
    units: data?.units ?? [],
    contents: data?.contents ?? { units: 0, tasks: 0, exams: 0, slots: 0, sessions: 0, papers: 0 },
    error,
    isLoading,
    reload,
    addUnits: (names: string[]) => run(() => unitRepository.addMany(id, names)),
    setConfidence: (unitId: string, confidence: UnitConfidence) =>
      run(() => unitRepository.setConfidence(unitId, confidence)),
    removeUnit: (unitId: string) => run(() => unitRepository.remove(unitId)),
    removeSubject: () => run(() => subjects.remove(id), false),
  };
}
