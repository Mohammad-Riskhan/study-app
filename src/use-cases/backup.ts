import { MAX_BACKUP_BYTES } from '@/constants/backup';
import type { Database } from '@/db/database';
import { applyTheme } from '@/platform/appearance';
import { pickTextFile, shareTextFile } from '@/platform/files';
import { createBackupRepository } from '@/repositories/backup.repository';
import { createSettingsRepository } from '@/repositories/settings.repository';
import { backupFileName, readBackup, writeBackup } from '@/services/backup';
import type { Backup } from '@/types';
import { BackupError } from '@/types/errors';

export async function exportBackup(db: Database, now: Date): Promise<void> {
  const repository = createBackupRepository(db);
  const [tables, version] = [await repository.readAll(), await repository.version()];
  await shareTextFile(backupFileName(now), writeBackup(tables, version, now));
}

/** Lets the student choose a backup and checks it. Changes nothing yet. Null if cancelled. */
export async function chooseBackup(db: Database): Promise<Backup | null> {
  const file = await pickTextFile(MAX_BACKUP_BYTES);
  if (file === null) return null;
  if (file === 'too_large') throw new BackupError('This file is too large to be a backup.');
  const repository = createBackupRepository(db);
  return readBackup(file.text, await repository.version(), await repository.columns());
}

/** Replaces everything in the app with the backup, including settings. */
export async function restoreBackup(db: Database, { tables }: Backup): Promise<void> {
  try {
    await createBackupRepository(db).replaceAll(tables);
  } catch (error) {
    // The database's own rules are the last check, and it has undone the change.
    console.error(error);
    throw new BackupError('This backup is damaged and cannot be used. Nothing was changed.');
  }
  applyTheme((await createSettingsRepository(db).load()).theme);
}
