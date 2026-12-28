import { useSQLiteContext } from 'expo-sqlite';

import { clearSampleData, loadSampleData } from '@/use-cases/sample-data';

import type { RunWrite } from './use-focused-query';

/** Loads or clears the sample data. `run` comes from the screen's query. */
export function useSampleData(run: RunWrite) {
  const db = useSQLiteContext();

  return {
    loadSample: () => run(() => loadSampleData(db, new Date())),
    clearSample: () => run(() => clearSampleData(db)),
  };
}
