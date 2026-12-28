import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { createBackupRepository } from '@/repositories/backup.repository';
import type { Backup } from '@/types';
import { BackupError } from '@/types/errors';
import { chooseBackup, exportBackup, restoreBackup } from '@/use-cases/backup';

import { notifyDataChanged, notifyWritten } from './data-changed';

type Status = { kind: 'done' | 'error'; message: string } | null;

/** Backing up, restoring and deleting everything. `status` is the latest result. */
export function useDataActions() {
  const db = useSQLiteContext();
  const [status, setStatus] = useState<Status>(null);
  const [isBusy, setIsBusy] = useState(false);

  /** Resolves to undefined if it failed. */
  async function attempt<T>(action: () => Promise<T>, failure: string): Promise<T | undefined> {
    setIsBusy(true);
    setStatus(null);
    try {
      return await action();
    } catch (error) {
      if (!(error instanceof BackupError)) console.error(error);
      const message = error instanceof BackupError ? error.message : failure;
      setStatus({ kind: 'error', message });
      return undefined;
    } finally {
      setIsBusy(false);
    }
  }

  /** For writes that replace what every screen shows. */
  async function replace(action: () => Promise<void>, done: string, failure: string) {
    await attempt(async () => {
      await action();
      notifyDataChanged();
      notifyWritten();
      setStatus({ kind: 'done', message: done });
    }, failure);
  }

  return {
    status,
    isBusy,
    exportData: () =>
      attempt(() => exportBackup(db, new Date()), 'Could not make the backup. Please try again.'),
    /** Resolves to a checked backup, or null or undefined if there is none to restore. */
    choose: () => attempt(() => chooseBackup(db), 'Could not read that file. Please try again.'),
    restore: (backup: Backup) =>
      replace(
        () => restoreBackup(db, backup),
        'Your backup is restored.',
        'Could not restore the backup. Please try again.'
      ),
    deleteAll: () =>
      replace(
        () => createBackupRepository(db).deleteAll(),
        'Everything was deleted.',
        'Could not delete your data. Please try again.'
      ),
  };
}
