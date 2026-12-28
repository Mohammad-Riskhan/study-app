import { EXTRA_MINUTES } from '@/constants/focus';
import type { Database } from '@/db/database';
import { createExamRepository } from '@/repositories/exam.repository';
import { createSessionRepository } from '@/repositories/session.repository';
import { createTaskRepository } from '@/repositories/task.repository';
import { isWorthKeeping, sessionEnd } from '@/services/focus';
import type { SessionOutcome, StudySession } from '@/types';

/** Ends the running session and saves what the student said about it. */
export async function finishSession(
  db: Database,
  session: StudySession,
  outcome: SessionOutcome,
  now: Date
): Promise<void> {
  const sessions = createSessionRepository(db);

  await db.withTransactionAsync(async () => {
    if (isWorthKeeping(session, now)) {
      await sessions.end(session.id, sessionEnd(session, now).toISOString());
    } else {
      await sessions.remove(session.id);
    }
    if (outcome === 'done') await setItemDone(db, session, true);
    if (outcome === 'more') await sessions.start(session, EXTRA_MINUTES);
  });
}

/** Completes or reopens what the session was for. */
export async function setItemDone(
  db: Database,
  { taskId, unitId, examId }: StudySession,
  isDone: boolean
): Promise<void> {
  if (taskId) await createTaskRepository(db).setCompleted(taskId, isDone);
  if (unitId && examId) await createExamRepository(db).setRevised(examId, unitId, isDone);
}
