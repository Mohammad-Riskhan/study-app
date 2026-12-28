import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';

import { createExamRepository } from '@/repositories/exam.repository';
import { createPaperRepository } from '@/repositories/paper.repository';
import { createSessionRepository } from '@/repositories/session.repository';
import { createSubjectRepository } from '@/repositories/subject.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import type { ReviewData } from '@/services/weekly-review';

import { useFocusedQuery } from './use-focused-query';

/** Longer than a week, so the review can pick out the exact days itself. */
const LOADED_DAYS = 8;

/** What the weekly review is worked out from. */
export function useWeeklyReview() {
  const db = useSQLiteContext();
  const load = useCallback(async (): Promise<ReviewData> => {
    const since = new Date(Date.now() - LOADED_DAYS * 86_400_000).toISOString();
    const taskRepository = createTaskRepository(db);
    const [subjects, tasks, exams, sessions, papers, catchUps] = await Promise.all([
      createSubjectRepository(db).list(),
      taskRepository.list(),
      createExamRepository(db).list(),
      createSessionRepository(db).listSince(since),
      createPaperRepository(db).listSince(since),
      taskRepository.listCatchUps(),
    ]);
    return { subjects, tasks, exams, sessions, papers, catchUps };
  }, [db]);
  const { data, error, reload } = useFocusedQuery(load);

  return { data, error, reload };
}
