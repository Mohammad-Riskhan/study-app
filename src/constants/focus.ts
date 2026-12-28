/** Session lengths to choose from, shortest first. */
export const SESSION_MINUTES = [25, 45, 60] as const;

/** "Add 15 minutes" at the end of a session. */
export const EXTRA_MINUTES = 15;

/** Shorter sessions were probably started by mistake, so they are not kept. */
export const MIN_SESSION_MINUTES = 1;
