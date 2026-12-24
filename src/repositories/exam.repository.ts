import type { Database } from '@/db/database';
import type { Exam, ExamInput, ExamType, ExamUnit, ExamWithUnits, UnitConfidence } from '@/types';

import { defaultStamp, type Stamp } from './stamp';

interface ExamRow {
  id: string;
  subject_id: string;
  title: string;
  type: ExamType;
  exam_date: string;
  location: string;
  created_at: string;
  updated_at: string;
  subject_name: string;
  subject_color: string;
}

interface ExamUnitRow {
  exam_id: string;
  unit_id: string;
  is_revised: number;
  snoozed_until: string | null;
  name: string;
  position: number;
  confidence: UnitConfidence;
}

const SELECT_EXAMS = `
  SELECT e.*, s.name AS subject_name, s.color AS subject_color
  FROM exams e
  JOIN subjects s ON s.id = e.subject_id`;

const SELECT_UNITS = `
  SELECT eu.*, u.name, u.position, u.confidence
  FROM exam_units eu
  JOIN units u ON u.id = eu.unit_id`;

export function createExamRepository(db: Database, stamp: Stamp = defaultStamp) {
  async function insert(exam: Exam): Promise<void> {
    await db.runAsync(
      `INSERT INTO exams (id, subject_id, title, type, exam_date, location, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      exam.id,
      exam.subjectId,
      exam.title,
      exam.type,
      exam.examDate,
      exam.location,
      exam.createdAt,
      exam.updatedAt
    );
  }

  return {
    async list(): Promise<ExamWithUnits[]> {
      const [exams, units] = await Promise.all([
        db.getAllAsync<ExamRow>(`${SELECT_EXAMS} ORDER BY e.exam_date, e.created_at`),
        db.getAllAsync<ExamUnitRow>(`${SELECT_UNITS} ORDER BY u.position`),
      ]);
      return exams.map((exam) =>
        toExam(
          exam,
          units.filter((unit) => unit.exam_id === exam.id)
        )
      );
    },

    async findById(id: string): Promise<ExamWithUnits | null> {
      const exam = await db.getFirstAsync<ExamRow>(`${SELECT_EXAMS} WHERE e.id = ?`, id);
      if (!exam) return null;
      const units = await db.getAllAsync<ExamUnitRow>(
        `${SELECT_UNITS} WHERE eu.exam_id = ? ORDER BY u.position`,
        id
      );
      return toExam(exam, units);
    },

    async create({ unitIds, ...fields }: ExamInput): Promise<void> {
      const now = stamp.now();
      const id = stamp.newId();
      await db.withTransactionAsync(async () => {
        await insert({ ...fields, id, createdAt: now, updatedAt: now });
        for (const unitId of unitIds) {
          await db.runAsync('INSERT INTO exam_units (exam_id, unit_id) VALUES (?, ?)', id, unitId);
        }
      });
    },

    /** Units that stay on the exam keep their revised state. */
    async update(id: string, { unitIds, ...fields }: ExamInput): Promise<void> {
      await db.withTransactionAsync(async () => {
        await db.runAsync(
          `UPDATE exams
           SET subject_id = ?, title = ?, type = ?, exam_date = ?, location = ?, updated_at = ?
           WHERE id = ?`,
          fields.subjectId,
          fields.title,
          fields.type,
          fields.examDate,
          fields.location,
          stamp.now(),
          id
        );
        const existing = await db.getAllAsync<{ unit_id: string }>(
          'SELECT unit_id FROM exam_units WHERE exam_id = ?',
          id
        );
        const before = new Set(existing.map((row) => row.unit_id));
        const after = new Set(unitIds);
        for (const unitId of before) {
          if (after.has(unitId)) continue;
          await db.runAsync(
            'DELETE FROM exam_units WHERE exam_id = ? AND unit_id = ?',
            id,
            unitId
          );
        }
        for (const unitId of after) {
          if (before.has(unitId)) continue;
          await db.runAsync('INSERT INTO exam_units (exam_id, unit_id) VALUES (?, ?)', id, unitId);
        }
      });
    },

    async setRevised(examId: string, unitId: string, isRevised: boolean): Promise<void> {
      await db.runAsync(
        'UPDATE exam_units SET is_revised = ? WHERE exam_id = ? AND unit_id = ?',
        isRevised ? 1 : 0,
        examId,
        unitId
      );
    },

    async snoozeUnit(examId: string, unitId: string, until: string | null): Promise<void> {
      await db.runAsync(
        'UPDATE exam_units SET snoozed_until = ? WHERE exam_id = ? AND unit_id = ?',
        until,
        examId,
        unitId
      );
    },

    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM exams WHERE id = ?', id);
    },

    /** Puts back a deleted exam with its units and their revised state. */
    async restore(exam: ExamWithUnits): Promise<void> {
      await db.withTransactionAsync(async () => {
        await insert(exam);
        for (const unit of exam.units) {
          await db.runAsync(
            `INSERT INTO exam_units (exam_id, unit_id, is_revised, snoozed_until)
             VALUES (?, ?, ?, ?)`,
            exam.id,
            unit.unitId,
            unit.isRevised ? 1 : 0,
            unit.snoozedUntil
          );
        }
      });
    },
  };
}

function toExam(row: ExamRow, units: ExamUnitRow[]): ExamWithUnits {
  return {
    id: row.id,
    subjectId: row.subject_id,
    title: row.title,
    type: row.type,
    examDate: row.exam_date,
    location: row.location,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    subjectName: row.subject_name,
    subjectColor: row.subject_color,
    units: units.map(toExamUnit),
  };
}

function toExamUnit(row: ExamUnitRow): ExamUnit {
  return {
    unitId: row.unit_id,
    name: row.name,
    position: row.position,
    confidence: row.confidence,
    isRevised: row.is_revised === 1,
    snoozedUntil: row.snoozed_until,
  };
}
