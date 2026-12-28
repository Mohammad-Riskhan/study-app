/** Every table in a backup. Each one comes after the tables it refers to. */
export const BACKUP_TABLES = [
  'settings',
  'subjects',
  'units',
  'tasks',
  'exams',
  'exam_units',
  'timetable_slots',
  'study_sessions',
  'missed_classes',
  'paper_attempts',
] as const;

/** Far larger than years of use would need. */
export const MAX_BACKUP_BYTES = 20 * 1024 * 1024;
