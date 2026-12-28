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

export interface Task {
  id: string;
  subjectId: string;
  title: string;
  notes: string;
  dueDate: string; // ISO string
  priority: Priority;
  estimateMinutes: number;
  completedAt: string | null; // ISO string; null while pending
  snoozedUntil: string | null; // ISO string; set by "Not now"
  createdAt: string;
  updatedAt: string;
}

export type TaskInput = Pick<
  Task,
  'subjectId' | 'title' | 'notes' | 'dueDate' | 'priority' | 'estimateMinutes'
>;

export interface TaskWithSubject extends Task {
  subjectName: string;
  subjectColor: string;
}

export type ExamType = 'term_test' | 'final';

export interface Exam {
  id: string;
  subjectId: string;
  title: string;
  type: ExamType;
  examDate: string; // ISO string
  location: string;
  createdAt: string;
  updatedAt: string;
}

export type ExamInput = Pick<Exam, 'subjectId' | 'title' | 'type' | 'examDate' | 'location'> & {
  unitIds: string[];
};

/** A unit as covered by one exam. Each exam tracks its own revision. */
export interface ExamUnit {
  unitId: string;
  name: string;
  position: number;
  confidence: UnitConfidence;
  isRevised: boolean;
  snoozedUntil: string | null; // ISO string; set by "Not now"
}

export interface ExamWithUnits extends Exam {
  subjectName: string;
  subjectColor: string;
  units: ExamUnit[];
}

export type SlotType = 'school' | 'tuition' | 'self_study';

export interface TimetableSlot {
  id: string;
  type: SlotType;
  subjectId: string | null; // Only school slots may have no subject
  title: string;
  dayOfWeek: number; // 0 = Sun, 1 = Mon, ..., 6 = Sat
  startTime: string; // "HH:mm" (24-hour)
  endTime: string; // "HH:mm" (24-hour)
  location: string;
  createdAt: string;
  updatedAt: string;
}

export type SlotInput = Omit<TimetableSlot, 'id' | 'createdAt' | 'updatedAt'>;

export interface SlotWithSubject extends TimetableSlot {
  subjectName: string | null;
  subjectColor: string | null;
}

/** One class the student did not go to. */
export interface MissedClass {
  id: string;
  slotId: string;
  day: string; // Local "YYYY-MM-DD"
  taskId: string | null; // The catch-up task, unless deleted or never made
}

export type PaperType = 'past' | 'model' | 'term_test';

/** MCQ and written marks are kept apart, because they are not comparable. */
export type PaperPart = 'mcq' | 'written' | 'full';

/** A paper the student has done, with the marks they entered. */
export interface Paper {
  id: string;
  subjectId: string;
  year: number;
  type: PaperType;
  part: PaperPart;
  marks: number;
  totalMarks: number;
  doneAt: string; // ISO string
  createdAt: string;
  updatedAt: string;
}

export type PaperInput = Omit<Paper, 'id' | 'createdAt' | 'updatedAt'>;

/** How much would be deleted along with a subject. */
export interface SubjectContents {
  units: number;
  tasks: number;
  exams: number;
  slots: number;
  sessions: number;
  papers: number;
}

/** What a focus session is for: a task, a unit (perhaps for one exam), or a subject. */
export interface FocusTarget {
  subjectId: string;
  taskId: string | null;
  unitId: string | null;
  examId: string | null;
}

export interface StudySession extends FocusTarget {
  id: string;
  startedAt: string; // ISO string
  plannedMinutes: number;
  endedAt: string | null; // ISO string; null while running
  createdAt: string;
  updatedAt: string;
}

export interface SessionWithNames extends StudySession {
  subjectName: string;
  /** The task or unit, or the subject if that was deleted. */
  title: string;
}

/** `done` also completes the task or revises the unit; `more` starts another session. */
export type SessionOutcome = 'done' | 'not_yet' | 'more';

/** One database row as saved in a backup file. */
export type BackupRow = Record<string, string | number | null>;

export type BackupTables = Record<string, BackupRow[] | undefined>;

export interface Backup {
  app: string;
  version: number; // The database version it was made from
  exportedAt: string; // ISO string
  tables: BackupTables;
}

/** The columns each table has, used to check a backup before restoring it. */
export type TableColumns = Record<string, { name: string; type: string; isRequired: boolean }[]>;

export type ThemeChoice = 'system' | 'light' | 'dark';

export interface Settings {
  theme: ThemeChoice;
  taskReminders: boolean;
  examReminders: boolean;
  classReminders: boolean;
  morningSummary: boolean;
  morningTime: string; // "HH:mm" (24-hour)
  hasSampleData: boolean; // Shows a label until the sample data is cleared
}

/** A notification the phone should show. Weekly ones repeat until cancelled. */
export interface Reminder {
  id: string;
  title: string;
  body: string;
  /** The screen that opens when it is tapped. */
  url: string;
  when: { at: string } | { dayOfWeek: number; time: string }; // ISO string, or a weekly time
}

/** Whether the phone lets the app show notifications, or lets it ask. */
export type NotificationPermission = 'granted' | 'can_ask' | 'blocked';
