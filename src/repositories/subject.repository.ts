import type { Database } from '@/db/database';
import type { Subject, SubjectInput, SubjectSummary } from '@/types';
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

    /** Also deletes the subject's units, through the foreign key. */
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
