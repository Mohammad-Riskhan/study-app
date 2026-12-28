import type { Database } from '@/db/database';
import type { Priority, Task, TaskInput, TaskWithSubject } from '@/types';

import { defaultStamp, type Stamp } from './stamp';

interface TaskRow {
  id: string;
  subject_id: string;
  title: string;
  notes: string;
  due_date: string;
  priority: Priority;
  estimate_minutes: number;
  completed_at: string | null;
  snoozed_until: string | null;
  created_at: string;
  updated_at: string;
}

interface TaskWithSubjectRow extends TaskRow {
  subject_name: string;
  subject_color: string;
}

export function createTaskRepository(db: Database, stamp: Stamp = defaultStamp) {
  async function insert(task: Task): Promise<void> {
    await db.runAsync(
      `INSERT INTO tasks (id, subject_id, title, notes, due_date, priority, estimate_minutes,
                          completed_at, snoozed_until, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      task.id,
      task.subjectId,
      task.title,
      task.notes,
      task.dueDate,
      task.priority,
      task.estimateMinutes,
      task.completedAt,
      task.snoozedUntil,
      task.createdAt,
      task.updatedAt
    );
  }

  return {
    async list(): Promise<TaskWithSubject[]> {
      const rows = await db.getAllAsync<TaskWithSubjectRow>(
        `SELECT t.*, s.name AS subject_name, s.color AS subject_color
         FROM tasks t
         JOIN subjects s ON s.id = t.subject_id
         ORDER BY t.due_date, t.created_at`
      );
      return rows.map(toTaskWithSubject);
    },

    /** Unfinished tasks that were added for a missed class, sorted by due date. */
    async listCatchUps(): Promise<TaskWithSubject[]> {
      const rows = await db.getAllAsync<TaskWithSubjectRow>(
        `SELECT t.*, s.name AS subject_name, s.color AS subject_color
         FROM tasks t
         JOIN subjects s ON s.id = t.subject_id
         WHERE t.completed_at IS NULL AND t.id IN (SELECT task_id FROM missed_classes)
         ORDER BY t.due_date, t.created_at`
      );
      return rows.map(toTaskWithSubject);
    },

    async findById(id: string): Promise<Task | null> {
      const row = await db.getFirstAsync<TaskRow>('SELECT * FROM tasks WHERE id = ?', id);
      return row ? toTask(row) : null;
    },

    /** Resolves to the new task's id. */
    async create(input: TaskInput): Promise<string> {
      const now = stamp.now();
      const id = stamp.newId();
      await insert({
        ...input,
        id,
        completedAt: null,
        snoozedUntil: null,
        createdAt: now,
        updatedAt: now,
      });
      return id;
    },

    /** Saves the form fields. Editing a task also ends any "Not now". */
    async update(id: string, input: TaskInput): Promise<void> {
      await db.runAsync(
        `UPDATE tasks
         SET subject_id = ?, title = ?, notes = ?, due_date = ?, priority = ?,
             estimate_minutes = ?, snoozed_until = NULL, updated_at = ?
         WHERE id = ?`,
        input.subjectId,
        input.title,
        input.notes,
        input.dueDate,
        input.priority,
        input.estimateMinutes,
        stamp.now(),
        id
      );
    },

    async setCompleted(id: string, isCompleted: boolean): Promise<void> {
      const now = stamp.now();
      await db.runAsync(
        'UPDATE tasks SET completed_at = ?, updated_at = ? WHERE id = ?',
        isCompleted ? now : null,
        now,
        id
      );
    },

    async snooze(id: string, until: string | null): Promise<void> {
      await db.runAsync(
        'UPDATE tasks SET snoozed_until = ?, updated_at = ? WHERE id = ?',
        until,
        stamp.now(),
        id
      );
    },

    async remove(id: string): Promise<void> {
      await db.runAsync('DELETE FROM tasks WHERE id = ?', id);
    },

    /** Puts back a deleted task exactly as it was. */
    restore: insert,
  };
}

function toTaskWithSubject(row: TaskWithSubjectRow): TaskWithSubject {
  return {
    ...toTask(row),
    subjectName: row.subject_name,
    subjectColor: row.subject_color,
  };
}

function toTask(row: TaskRow): Task {
  return {
    id: row.id,
    subjectId: row.subject_id,
    title: row.title,
    notes: row.notes,
    dueDate: row.due_date,
    priority: row.priority,
    estimateMinutes: row.estimate_minutes,
    completedAt: row.completed_at,
    snoozedUntil: row.snoozed_until,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
