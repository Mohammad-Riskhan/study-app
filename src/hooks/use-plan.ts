import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { createExamRepository } from '@/repositories/exam.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { createTaskRepository } from '@/repositories/task.repository';

import { useExamActions } from './use-exam-actions';
import { useFocusedQuery } from './use-focused-query';
import { useTaskActions } from './use-task-actions';

/** Everything Today needs: tasks, exams and the timetable. */
export function usePlan() {
  const db = useSQLiteContext();
  const load = useCallback(async () => {
    const [tasks, exams, slots] = await Promise.all([
      createTaskRepository(db).list(),
      createExamRepository(db).list(),
      createSlotRepository(db).list(),
    ]);
    return { tasks, exams, slots };
  }, [db]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);

  return {
    plan: data,
    error,
    isLoading,
    reload,
    ...useTaskActions(run),
    ...useExamActions(run),
  };
}
