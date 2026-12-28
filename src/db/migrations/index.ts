import { subjectsAndUnits } from './001-subjects-and-units';
import { tasks } from './002-tasks';
import { exams } from './003-exams';
import { timetable } from './004-timetable';
import { settings } from './005-settings';
import { studySessions } from './006-study-sessions';
import { missedClasses } from './007-missed-classes';
import { paperAttempts } from './008-paper-attempts';

/**
 * Position in this list is the schema version, starting at 1.
 * Never edit or reorder a released migration; add a new one.
 */
export const migrations: readonly string[] = [
  subjectsAndUnits,
  tasks,
  exams,
  timetable,
  settings,
  studySessions,
  missedClasses,
  paperAttempts,
];
