import type { Database } from '@/db/database';
import type { Paper, PaperInput, PaperPart, PaperType } from '@/types';

import { defaultStamp, type Stamp } from './stamp';

interface PaperRow {
  id: string;
  subject_id: string;
  year: number;
  type: PaperType;
  part: PaperPart;
  marks: number;
  total_marks: number;
  done_at: string;
  created_at: string;
  updated_at: string;
}

export function createPaperRepository(db: Database, stamp: Stamp = defaultStamp) {
  async function insert(paper: Paper): Promise<void> {
    await db.runAsync(
      `INSERT INTO paper_attempts (id, subject_id, year, type, part, marks, total_marks, done_at,
                                   created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      paper.id,
      paper.subjectId,
      paper.year,
      paper.type,
      paper.part,
      paper.marks,
      paper.totalMarks,
      paper.doneAt,
      paper.createdAt,
      paper.updatedAt
    );
  }

  return {
    /** Oldest first. */
    async listBySubject(subjectId: string): Promise<Paper[]> {
      const rows = await db.getAllAsync<PaperRow>(
        'SELECT * FROM paper_attempts WHERE subject_id = ? ORDER BY done_at, created_at',
        subjectId
      );
      return rows.map(toPaper);
    },

    /** Papers of every subject done at this ISO time or later. */
    async listSince(doneAt: string): Promise<Paper[]> {
      const rows = await db.getAllAsync<PaperRow>(
        'SELECT * FROM paper_attempts WHERE done_at >= ? ORDER BY done_at',
        doneAt
      );
      return rows.map(toPaper);
    },

    async findById(id: string): Promise<Paper | null> {
      const row = await db.getFirstAsync<PaperRow>('SELECT * FROM paper_attempts WHERE id = ?', id);
      return row ? toPaper(row) : null;
    },

    async create(input: PaperInput): Promise<void> {
      const now = stamp.now();
      await insert({ ...input, id: stamp.newId(), createdAt: now, updatedAt: now });
    },

    async update(id: string, input: PaperInput): Promise<void> {
      await db.runAsync(
        `UPDATE paper_attempts
         SET subject_id = ?, year = ?, type = ?, part = ?, marks = ?, total_marks = ?,
             done_at = ?, updated_at = ?
         WHERE id = ?`,
        input.subjectId,
        input.year,
        input.type,
        input.part,
        input.marks,
        input.totalMarks,
        input.doneAt,
        stamp.now(),
        id
      );
    },

    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM paper_attempts WHERE id = ?', id);
    },

    /** Puts back a deleted paper exactly as it was. */
    restore: insert,
  };
}

function toPaper(row: PaperRow): Paper {
  return {
    id: row.id,
    subjectId: row.subject_id,
    year: row.year,
    type: row.type,
    part: row.part,
    marks: row.marks,
    totalMarks: row.total_marks,
    doneAt: row.done_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
