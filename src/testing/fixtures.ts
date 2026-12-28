import type { ExamUnit, ExamWithUnits, Paper, SlotWithSubject, TaskWithSubject } from '@/types';

const stamps = { createdAt: '2026-12-01T00:00:00.000Z', updatedAt: '2026-12-01T00:00:00.000Z' };
const subject = { subjectId: 'subject', subjectName: 'Physics', subjectColor: '#3B82F6' };

/** Each function makes a plain example. Override only what a test is about. */
export function makeTask(overrides: Partial<TaskWithSubject> = {}): TaskWithSubject {
  return {
    ...stamps,
    ...subject,
    id: 'task',
    title: 'Task',
    notes: '',
    dueDate: '2026-12-31T12:00:00.000Z',
    priority: 'medium',
    estimateMinutes: 30,
    completedAt: null,
    snoozedUntil: null,
    ...overrides,
  };
}

export function makeExamUnit(overrides: Partial<ExamUnit> = {}): ExamUnit {
  return {
    unitId: 'unit',
    name: 'Unit',
    position: 1,
    confidence: 'okay',
    isRevised: false,
    snoozedUntil: null,
    ...overrides,
  };
}

export function makeExam(overrides: Partial<ExamWithUnits> = {}): ExamWithUnits {
  return {
    ...stamps,
    ...subject,
    id: 'exam',
    title: 'Term test',
    type: 'term_test',
    examDate: '2026-12-31T03:00:00.000Z',
    location: '',
    units: [makeExamUnit()],
    ...overrides,
  };
}

export function makePaper(overrides: Partial<Paper> = {}): Paper {
  return {
    ...stamps,
    id: 'paper',
    subjectId: 'subject',
    year: 2024,
    type: 'past',
    part: 'mcq',
    marks: 30,
    totalMarks: 50,
    doneAt: '2026-12-20T10:00:00.000Z',
    ...overrides,
  };
}

/** A Thursday tuition class from 2 PM to 4 PM. */
export function makeSlot(overrides: Partial<SlotWithSubject> = {}): SlotWithSubject {
  return {
    ...stamps,
    ...subject,
    id: 'slot',
    type: 'tuition',
    title: '',
    dayOfWeek: 4,
    startTime: '14:00',
    endTime: '16:00',
    location: '',
    ...overrides,
  };
}
