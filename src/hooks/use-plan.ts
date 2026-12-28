import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { createExamRepository } from '@/repositories/exam.repository';
import { createMissedClassRepository } from '@/repositories/missed-class.repository';
import { createSessionRepository } from '@/repositories/session.repository';
import { createSettingsRepository } from '@/repositories/settings.repository';
import { createSlotRepository } from '@/repositories/slot.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { dateToDay } from '@/utils/date';

import { useAttendanceActions } from './use-attendance-actions';
import { useExamActions } from './use-exam-actions';
import { useFocusedQuery } from './use-focused-query';
import { useSampleData } from './use-sample-data';
import { useTaskActions } from './use-task-actions';

/**
 * Everything Today needs: tasks, exams, the timetable, any running session, and
 * the classes missed today.
 */
export function usePlan() {
  const db = useSQLiteContext();
  const load = useCallback(async () => {
    const [tasks, exams, slots, session, missed, subjects, settings] = await Promise.all([
      createTaskRepository(db).list(),
      createExamRepository(db).list(),
      createSlotRepository(db).list(),
      createSessionRepository(db).findRunning(),
      createMissedClassRepository(db).listSince(dateToDay(new Date())),
      createSubjectRepository(db).list(),
      createSettingsRepository(db).load(),
    ]);
    return { tasks, exams, slots, session, missed, isEmpty: subjects.length === 0, hasSampleData: settings.hasSampleData };
  }, [db]);
  const { data, error, isLoading, reload, run } = useFocusedQuery(load);

  return {
    plan: data,
    error,
    isLoading,
    reload,
    ...useTaskActions(run),
    ...useExamActions(run),
    ...useAttendanceActions(run),
    ...useSampleData(run),
  };
}
