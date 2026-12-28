import type { Database } from '@/db/database';
import type { Subject, SubjectContents, SubjectInput, SubjectSummary } from '@/types';
import { DuplicateSubjectError } from '@/types/errors';

import { defaultStamp, type Stamp } from './stamp';

interface SubjectRow {
  id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

interface SubjectSummaryRow extends SubjectRow {
  unit_count: number;
  weak_unit_count: number;
}

export function createSubjectRepository(db: Database, stamp: Stamp = defaultStamp) {
  return {
    async list(): Promise<SubjectSummary[]> {
      const rows = await db.getAllAsync<SubjectSummaryRow>(
        `SELECT s.*,
                COUNT(u.id) AS unit_count,
                COUNT(CASE WHEN u.confidence = 'weak' THEN 1 END) AS weak_unit_count
         FROM subjects s
         LEFT JOIN units u ON u.subject_id = s.id
         GROUP BY s.id
         ORDER BY s.name`
      );
      return rows.map((row) => ({
        ...toSubject(row),
        unitCount: row.unit_count,
        weakUnitCount: row.weak_unit_count,
      }));
    },

    async findById(id: string): Promise<Subject | null> {
      const row = await db.getFirstAsync<SubjectRow>('SELECT * FROM subjects WHERE id = ?', id);
      return row ? toSubject(row) : null;
    },

    async countContents(id: string): Promise<SubjectContents> {
      const row = await db.getFirstAsync<SubjectContents>(
        `SELECT (SELECT COUNT(*) FROM units WHERE subject_id = s.id) AS units,
                (SELECT COUNT(*) FROM tasks WHERE subject_id = s.id) AS tasks,
                (SELECT COUNT(*) FROM exams WHERE subject_id = s.id) AS exams,
                (SELECT COUNT(*) FROM timetable_slots WHERE subject_id = s.id) AS slots,
                (SELECT COUNT(*) FROM study_sessions WHERE subject_id = s.id) AS sessions,
                (SELECT COUNT(*) FROM paper_attempts WHERE subject_id = s.id) AS papers
         FROM subjects s
         WHERE s.id = ?`,
        id
      );
      return row ?? { units: 0, tasks: 0, exams: 0, slots: 0, sessions: 0, papers: 0 };
    },

    async create({ name, color }: SubjectInput): Promise<void> {
      const now = stamp.now();
      await rejectDuplicates(name, () =>
        db.runAsync(
          'INSERT INTO subjects (id, name, color, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
          stamp.newId(),
          name,
          color,
          now,
          now
        )
      );
    },

    async update(id: string, { name, color }: SubjectInput): Promise<void> {
      await rejectDuplicates(name, () =>
        db.runAsync(
          'UPDATE subjects SET name = ?, color = ?, updated_at = ? WHERE id = ?',
          name,
          color,
          stamp.now(),
          id
        )
      );
    },

    /** Also deletes everything counted by countContents, through foreign keys. */
    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM subjects WHERE id = ?', id);
    },
  };
}

function toSubject(row: SubjectRow): Subject {
  return {
    id: row.id,
    name: row.name,
    color: row.color,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function rejectDuplicates(name: string, write: () => Promise<unknown>): Promise<void> {
  try {
    await write();
  } catch (error) {
    if (String(error).includes('UNIQUE constraint failed: subjects.name')) {
      throw new DuplicateSubjectError(name);
    }
    throw error;
  }
}
