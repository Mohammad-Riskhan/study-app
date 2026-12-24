import type { Database } from '@/db/database';
import type { SlotInput, SlotType, SlotWithSubject, TimetableSlot } from '@/types';

import { defaultStamp, type Stamp } from './stamp';

interface SlotRow {
  id: string;
  type: SlotType;
  subject_id: string | null;
  title: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  location: string;
  created_at: string;
  updated_at: string;
  subject_name: string | null;
  subject_color: string | null;
}

const SELECT_SLOTS = `
  SELECT t.*, s.name AS subject_name, s.color AS subject_color
  FROM timetable_slots t
  LEFT JOIN subjects s ON s.id = t.subject_id`;

export function createSlotRepository(db: Database, stamp: Stamp = defaultStamp) {
  async function insert(slot: TimetableSlot): Promise<void> {
    await db.runAsync(
      `INSERT INTO timetable_slots (id, type, subject_id, title, day_of_week, start_time,
                                    end_time, location, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      slot.id,
      slot.type,
      slot.subjectId,
      slot.title,
      slot.dayOfWeek,
      slot.startTime,
      slot.endTime,
      slot.location,
      slot.createdAt,
      slot.updatedAt
    );
  }

  return {
    async list(): Promise<SlotWithSubject[]> {
      const rows = await db.getAllAsync<SlotRow>(
        `${SELECT_SLOTS} ORDER BY t.day_of_week, t.start_time, t.end_time`
      );
      return rows.map(toSlot);
    },

    async create(input: SlotInput): Promise<void> {
      const now = stamp.now();
      await insert({ ...input, id: stamp.newId(), createdAt: now, updatedAt: now });
    },

    async update(id: string, input: SlotInput): Promise<void> {
      await db.runAsync(
        `UPDATE timetable_slots
         SET type = ?, subject_id = ?, title = ?, day_of_week = ?, start_time = ?,
             end_time = ?, location = ?, updated_at = ?
         WHERE id = ?`,
        input.type,
        input.subjectId,
        input.title,
        input.dayOfWeek,
        input.startTime,
        input.endTime,
        input.location,
        stamp.now(),
        id
      );
    },

    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM timetable_slots WHERE id = ?', id);
    },

    /** Puts back a deleted slot exactly as it was. */
    restore: insert,
  };
}

function toSlot(row: SlotRow): SlotWithSubject {
  return {
    id: row.id,
    type: row.type,
    subjectId: row.subject_id,
    title: row.title,
    dayOfWeek: row.day_of_week,
    startTime: row.start_time,
    endTime: row.end_time,
    location: row.location,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    subjectName: row.subject_name,
    subjectColor: row.subject_color,
  };
}
