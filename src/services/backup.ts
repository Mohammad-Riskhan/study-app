import { BACKUP_TABLES } from '@/constants/backup';
import type { Backup, BackupRow, BackupTables, TableColumns } from '@/types';
import { BackupError } from '@/types/errors';
import { dateToDay } from '@/utils/date';

const APP = 'study-planner';

/** "study-planner-2026-12-28.json" */
export function backupFileName(now: Date): string {
  return `${APP}-${dateToDay(now)}.json`;
}

/** `version` is the database version the rows came from. */
export function writeBackup(tables: BackupTables, version: number, now: Date): string {
  const backup: Backup = { app: APP, version, exportedAt: now.toISOString(), tables };
  return JSON.stringify(backup);
}

/**
 * Checks a chosen file in full and returns its contents. Throws a BackupError
 * with a message for the student if any part of it cannot be used.
 */
export function readBackup(text: string, version: number, columns: TableColumns): Backup {
  const backup = parse(text);
  if (backup.version > version) {
    throw new BackupError(
      'This backup is from a newer version of Study Planner. Update the app, then try again.'
    );
  }
  const names: readonly string[] = BACKUP_TABLES;
  if (Object.keys(backup.tables).some((name) => !names.includes(name))) throw damaged();
  for (const name of BACKUP_TABLES) {
    const rows = backup.tables[name];
    // A backup made before a table was added does not have it.
    if (rows === undefined && backup.version < version) continue;
    if (!Array.isArray(rows)) throw damaged();
    if (!rows.every((row) => isValidRow(row, columns[name] ?? []))) throw damaged();
  }
  return backup;
}

/** "3 subjects, 12 tasks and 2 exams" */
export function describeBackup({ tables }: Backup): string {
  const count = (rows: BackupRow[] | undefined, noun: string) => {
    const total = rows?.length ?? 0;
    return `${total} ${noun}${total === 1 ? '' : 's'}`;
  };
  return `${count(tables.subjects, 'subject')}, ${count(tables.tasks, 'task')} and ${count(tables.exams, 'exam')}`;
}

function parse(text: string): Backup {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw notABackup();
  }
  if (!isObject(value) || value.app !== APP) throw notABackup();
  const { version, exportedAt, tables } = value;
  if (!Number.isInteger(version) || (version as number) < 1) throw damaged();
  if (!isDate(exportedAt) || !isObject(tables)) throw damaged();
  return value as unknown as Backup;
}

function isValidRow(row: unknown, columns: TableColumns[string]): boolean {
  if (!isObject(row)) return false;
  // Unknown names must never reach the SQL text.
  const known = new Map(columns.map((column) => [column.name, column]));
  if (Object.keys(row).some((name) => !known.has(name))) return false;

  return columns.every(({ name, type, isRequired }) => {
    const value = row[name];
    if (value === null || value === undefined) return !isRequired;
    if (type !== 'TEXT') return typeof value === 'number' && Number.isFinite(value);
    if (typeof value !== 'string') return false;
    // The app reads these as dates and times, so a bad one would break a screen.
    if (/_(at|date|until)$/.test(name)) return isDate(value);
    if (name === 'day') return /^\d{4}-\d{2}-\d{2}$/.test(value);
    if (/_time$/.test(name)) return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
    return true;
  });
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Only the form the app writes, because dates are also sorted as text. */
function isDate(value: unknown): boolean {
  if (typeof value !== 'string') return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString() === value;
}

const notABackup = () => new BackupError('This file is not a Study Planner backup.');
const damaged = () => new BackupError('This backup is damaged and cannot be used.');
