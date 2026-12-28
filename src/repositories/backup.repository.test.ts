import { BACKUP_TABLES } from '@/constants/backup';
import { prepareDatabase } from '@/db/client';
import type { Database } from '@/db/database';
import { migrations } from '@/db/migrations';
import { readBackup, writeBackup } from '@/services/backup';
import { makePaper } from '@/testing/fixtures';
import { openTestDatabase } from '@/testing/test-database';
import type { Backup, TableColumns } from '@/types';

import { createBackupRepository } from './backup.repository';
import { createExamRepository } from './exam.repository';
import { createMissedClassRepository } from './missed-class.repository';
import { createPaperRepository } from './paper.repository';
import { createSessionRepository } from './session.repository';
import { createSettingsRepository } from './settings.repository';
import { createSlotRepository } from './slot.repository';
import { createSubjectRepository } from './subject.repository';
import { createTaskRepository } from './task.repository';
import { createUnitRepository } from './unit.repository';

jest.mock('expo-crypto', () => ({ randomUUID: () => jest.requireActual('crypto').randomUUID() }));

const now = new Date('2026-12-28T10:00:00.000Z');
let db: Database;
let columns: TableColumns;

const openDatabase = async () => {
  const database = openTestDatabase();
  await prepareDatabase(database);
  return database;
};

/** A database with at least one row in every table. */
beforeEach(async () => {
  db = await openDatabase();
  await createSettingsRepository(db).save('theme', 'dark');
  await createSubjectRepository(db).create({ name: 'Physics', color: '#3B82F6' });
  const [{ id: subjectId }] = await createSubjectRepository(db).list();
  await createUnitRepository(db).addMany(subjectId, ['Waves']);
  const [{ id: unitId }] = await createUnitRepository(db).listAll();
  const taskId = await createTaskRepository(db).create({
    subjectId,
    title: "Robert'); DROP TABLE tasks;--",
    notes: 'සිංහල ✓',
    dueDate: now.toISOString(),
    priority: 'high',
    estimateMinutes: 30,
  });
  await createExamRepository(db).create({
    subjectId,
    title: 'Term test',
    type: 'term_test',
    examDate: now.toISOString(),
    location: '',
    unitIds: [unitId],
  });
  await createSlotRepository(db).create({
    type: 'tuition',
    subjectId,
    title: '',
    dayOfWeek: 4,
    startTime: '14:00',
    endTime: '16:00',
    location: '',
  });
  const [{ id: slotId }] = await createSlotRepository(db).list();
  await createSessionRepository(db).start({ subjectId, taskId, unitId, examId: null }, 25);
  await createMissedClassRepository(db).create({ slotId, day: '2026-12-24', taskId });
  await createPaperRepository(db).restore(makePaper({ subjectId, marks: 33.5 }));
  columns = await createBackupRepository(db).columns();
});

const backUp = async (): Promise<Backup> => {
  const repository = createBackupRepository(db);
  const text = writeBackup(await repository.readAll(), await repository.version(), now);
  return readBackup(text, await repository.version(), await repository.columns());
};
/** Reads the backup again after a change, as if it had been chosen from the phone. */
const check = async (change: (backup: Backup) => void) => {
  const backup = await backUp();
  change(backup);
  return () => readBackup(JSON.stringify(backup), migrations.length, columns);
};

it('covers every table in the database', async () => {
  const tables = await db.getAllAsync<{ name: string }>(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'"
  );
  expect(tables.map(({ name }) => name).sort()).toEqual([...BACKUP_TABLES].sort());
});

it('moves everything to another phone unchanged', async () => {
  const backup = await backUp();
  for (const table of BACKUP_TABLES) expect(backup.tables[table]).toHaveLength(1);
  const other = createBackupRepository(await openDatabase());
  await other.replaceAll(backup.tables);
  expect(await other.readAll()).toEqual(await createBackupRepository(db).readAll());
});

it('keeps the current data if the database refuses a row', async () => {
  const before = await createBackupRepository(db).readAll();
  const { tables } = await backUp();
  tables.tasks![0].subject_id = 'missing';
  await expect(createBackupRepository(db).replaceAll(tables)).rejects.toThrow('FOREIGN KEY');
  expect(await createBackupRepository(db).readAll()).toEqual(before);
});

it('deletes all study data but keeps settings', async () => {
  await createBackupRepository(db).deleteAll();
  const tables = await createBackupRepository(db).readAll();
  expect(Object.entries(tables).filter(([, rows]) => rows!.length > 0)).toEqual([
    ['settings', [{ key: 'theme', value: '"dark"' }]],
  ]);
});

it.each<[string, (backup: Backup) => void]>([
  ['a missing table', ({ tables }) => delete tables.tasks],
  ['an unknown table', ({ tables }) => (tables.sqlite_master = [])],
  ['a missing column', ({ tables }) => delete tables.tasks![0].title],
  ['SQL in a column name', ({ tables }) => (tables.tasks![0]['id) --'] = 'x')],
  ['a date that is not one', ({ tables }) => (tables.tasks![0].due_date = 'soon')],
  ['a time that is not one', ({ tables }) => (tables.timetable_slots![0].start_time = '25:00')],
  ['text instead of a number', ({ tables }) => (tables.paper_attempts![0].marks = '30')],
])('refuses a backup with %s', async (_, change) => {
  expect(await check(change)).toThrow('This backup is damaged');
});

it('refuses other files and backups from a newer app', async () => {
  expect(() => readBackup('hello', migrations.length, columns)).toThrow('not a Study Planner backup');
  expect(() => readBackup('null', migrations.length, columns)).toThrow('not a Study Planner backup');
  expect(await check((backup) => (backup.version += 1))).toThrow('newer version');
});

it('accepts an older backup from before a table existed', async () => {
  const read = await check((backup) => {
    backup.version -= 1;
    delete backup.tables.paper_attempts;
  });
  expect(read).not.toThrow();
});
