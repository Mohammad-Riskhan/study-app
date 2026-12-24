import { SNOOZE_HOURS } from '@/constants/next-action';

export const snoozeMessage = `Set aside for ${SNOOZE_HOURS} hours`;

/** When something set aside now should come back. */
export function snoozeEnd(): string {
  return new Date(Date.now() + SNOOZE_HOURS * 3_600_000).toISOString();
}
