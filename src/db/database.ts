import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * The part of expo-sqlite that the data layer uses. Tests supply the same
 * methods on top of Node's SQLite.
 */
export type Database = Pick<
  SQLiteDatabase,
  'execAsync' | 'getAllAsync' | 'getFirstAsync' | 'runAsync' | 'withTransactionAsync'
>;
