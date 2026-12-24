import type { Database } from '@/db/database';
import type { Unit, UnitConfidence } from '@/types';

import { defaultStamp, type Stamp } from './stamp';

interface UnitRow {
  id: string;
  subject_id: string;
  name: string;
  position: number;
  confidence: UnitConfidence;
  created_at: string;
  updated_at: string;
}

export function createUnitRepository(db: Database, stamp: Stamp = defaultStamp) {
  return {
    async listBySubject(subjectId: string): Promise<Unit[]> {
      const rows = await db.getAllAsync<UnitRow>(
        'SELECT * FROM units WHERE subject_id = ? ORDER BY position',
        subjectId
      );
      return rows.map(toUnit);
    },

    async listAll(): Promise<Unit[]> {
      const rows = await db.getAllAsync<UnitRow>('SELECT * FROM units ORDER BY position');
      return rows.map(toUnit);
    },

    /** Adds the units after the existing ones, in the order given. */
    async addMany(subjectId: string, names: string[]): Promise<void> {
      await db.withTransactionAsync(async () => {
        const last = await db.getFirstAsync<{ position: number | null }>(
          'SELECT MAX(position) AS position FROM units WHERE subject_id = ?',
          subjectId
        );
        let position = last?.position ?? 0;
        const now = stamp.now();
        for (const name of names) {
          position += 1;
          await db.runAsync(
            'INSERT INTO units (id, subject_id, name, position, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
            stamp.newId(),
            subjectId,
            name,
            position,
            now,
            now
          );
        }
      });
    },

    async setConfidence(id: string, confidence: UnitConfidence): Promise<void> {
      await db.runAsync(
        'UPDATE units SET confidence = ?, updated_at = ? WHERE id = ?',
        confidence,
        stamp.now(),
        id
      );
    },

    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM units WHERE id = ?', id);
    },
  };
}

function toUnit(row: UnitRow): Unit {
  return {
    id: row.id,
    subjectId: row.subject_id,
    name: row.name,
    position: row.position,
    confidence: row.confidence,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
