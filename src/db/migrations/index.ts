import { subjectsAndUnits } from './001-subjects-and-units';
import { tasks } from './002-tasks';

/**
 * Position in this list is the schema version, starting at 1.
 * Never edit or reorder a released migration; add a new one.
 */
export const migrations: readonly string[] = [subjectsAndUnits, tasks];
