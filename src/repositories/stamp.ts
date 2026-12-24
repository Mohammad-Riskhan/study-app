import { randomUUID } from 'expo-crypto';

/** Supplies ids and timestamps, so tests can use predictable ones. */
export interface Stamp {
  newId: () => string;
  now: () => string;
}

export const defaultStamp: Stamp = {
  newId: () => randomUUID(),
  now: () => new Date().toISOString(),
};
