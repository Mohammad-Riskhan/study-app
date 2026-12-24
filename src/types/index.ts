/**
 * Core Data Models for Study Planner v1.0
 * Pure TypeScript types - single source of truth across the app.
 */

export interface Subject {
  id: string;
  name: string;
  color: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export type SubjectInput = Pick<Subject, 'name' | 'color'>;

/** A subject as shown in lists, with counts worked out by the database. */
export interface SubjectSummary extends Subject {
  unitCount: number;
  weakUnitCount: number;
}

export type UnitConfidence = 'weak' | 'okay' | 'strong';

/** One part of a subject's syllabus. Exams will link to the units they cover. */
export interface Unit {
  id: string;
  subjectId: string;
  name: string;
  position: number;
  confidence: UnitConfidence;
  createdAt: string;
  updatedAt: string;
}

export type Priority = 'low' | 'medium' | 'high';

export type TaskStatus = 'pending' | 'completed';

export interface Task {
  id: string;
  subjectId: string;
  title: string;
  notes?: string;
  dueDate: string; // ISO string
  priority: Priority;
  status: TaskStatus;
  completedAt?: string; // ISO string
  reminderIds?: string; // JSON array string of scheduled notification IDs
  createdAt: string;
  updatedAt: string;
}

export interface Exam {
  id: string;
  subjectId: string;
  title: string;
  examDate: string; // ISO string
  createdAt: string;
  updatedAt: string;
}

export interface TimetableSlot {
  id: string;
  subjectId: string;
  dayOfWeek: number; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  startTime: string; // "HH:mm" (24-hour)
  endTime: string; // "HH:mm" (24-hour)
  location?: string;
  createdAt: string;
  updatedAt: string;
}

