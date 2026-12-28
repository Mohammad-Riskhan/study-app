/** When each reminder is sent. See docs/spec.md, section 4.5. */
export const TASK_REMINDER_HOURS = [24, 2] as const;
export const EXAM_REMINDER_DAYS = [7, 3, 1] as const;
export const CLASS_REMINDER_MINUTES = 15;

/** Morning summaries are planned this far ahead, and topped up when the app opens. */
export const MORNING_SUMMARY_DAYS = 7;

/** Task and exam reminders due from 9 PM to 6 AM are sent at 8 PM instead. */
export const NIGHT = { startHour: 21, endHour: 6, sendAtHour: 20 } as const;

/** iOS keeps only the nearest 64 pending notifications. */
export const MAX_REMINDERS = 60;
