import type { Database } from '@/db/database';
import type { FocusTarget, SessionWithNames, StudySession } from '@/types';

import { defaultStamp, type Stamp } from './stamp';

interface SessionRow {
  id: string;
  subject_id: string;
  task_id: string | null;
  unit_id: string | null;
  exam_id: string | null;
  started_at: string;
  planned_minutes: number;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

interface SessionWithNamesRow extends SessionRow {
  subject_name: string;
  title: string;
}

export function createSessionRepository(db: Database, stamp: Stamp = defaultStamp) {
  return {
    /** The session in progress. It keeps running until the student ends it. */
    async findRunning(): Promise<SessionWithNames | null> {
      const row = await db.getFirstAsync<SessionWithNamesRow>(
        `SELECT f.*, s.name AS subject_name, COALESCE(t.title, u.name, s.name) AS title
         FROM study_sessions f
         JOIN subjects s ON s.id = f.subject_id
         LEFT JOIN tasks t ON t.id = f.task_id
         LEFT JOIN units u ON u.id = f.unit_id
         WHERE f.ended_at IS NULL`
      );
      return row
        ? { ...toSession(row), subjectName: row.subject_name, title: row.title }
        : null;
    },

    /** Sessions started at this ISO time or later. */
    async listSince(startedAt: string): Promise<StudySession[]> {
      const rows = await db.getAllAsync<SessionRow>(
        'SELECT * FROM study_sessions WHERE started_at >= ? ORDER BY started_at',
        startedAt
      );
      return rows.map(toSession);
    },

    /** Fails if another session is running. */
    async start(target: FocusTarget, plannedMinutes: number): Promise<void> {
      const now = stamp.now();
      await db.runAsync(
        `INSERT INTO study_sessions (id, subject_id, task_id, unit_id, exam_id, started_at,
                                     planned_minutes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        stamp.newId(),
        target.subjectId,
        target.taskId,
        target.unitId,
        target.examId,
        now,
        plannedMinutes,
        now,
        now
      );
    },

    async end(id: string, endedAt: string): Promise<void> {
      await db.runAsync(
        'UPDATE study_sessions SET ended_at = ?, updated_at = ? WHERE id = ?',
        endedAt,
        stamp.now(),
        id
      );
    },

    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM study_sessions WHERE id = ?', id);
    },
  };
}

function toSession(row: SessionRow): StudySession {
  return {
    id: row.id,
    subjectId: row.subject_id,
    taskId: row.task_id,
    unitId: row.unit_id,
    examId: row.exam_id,
    startedAt: row.started_at,
    plannedMinutes: row.planned_minutes,
    endedAt: row.ended_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
