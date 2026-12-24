import type { SlotType, TimetableSlot } from '@/types';

/** Gaps shorter than this are not worth showing. */
const MIN_GAP_MINUTES = 15;

const TYPE_LABELS: Record<SlotType, string> = {
  school: 'School',
  tuition: 'Tuition',
  self_study: 'Self-study',
};

type SlotName = Pick<TimetableSlot, 'type' | 'title'> & { subjectName: string | null };
type SlotTime = Pick<TimetableSlot, 'dayOfWeek' | 'startTime' | 'endTime'>;

export type DayItem<T> =
  | { kind: 'slot'; slot: T }
  | { kind: 'free'; startTime: string; endTime: string };

export interface DaySituation<T> {
  /** The school or tuition class happening now. */
  current: T | null;
  /** The next school or tuition class today. */
  next: T | null;
  /** Minutes until `next`, or null if there are no more classes today. */
  freeMinutes: number | null;
  /** Subject of the self-study slot happening now. */
  studySubjectId: string | null;
}

/** "Chemistry tuition", "School", or the title the student gave it. */
export function slotName({ type, title, subjectName }: SlotName): string {
  if (title) return title;
  return subjectName ? `${subjectName} ${TYPE_LABELS[type].toLowerCase()}` : TYPE_LABELS[type];
}

export function isBusy(slot: Pick<TimetableSlot, 'type'>): boolean {
  return slot.type !== 'self_study';
}

/** Minutes since midnight for "HH:mm". */
export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function getDaySituation<T extends TimetableSlot>(now: Date, slots: T[]): DaySituation<T> {
  const minute = now.getHours() * 60 + now.getMinutes();
  const today = slots
    .filter((slot) => slot.dayOfWeek === now.getDay())
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const isNow = (slot: T) =>
    toMinutes(slot.startTime) <= minute && minute < toMinutes(slot.endTime);

  const next = today.find((slot) => isBusy(slot) && toMinutes(slot.startTime) > minute) ?? null;
  return {
    current: today.find((slot) => isBusy(slot) && isNow(slot)) ?? null,
    next,
    freeMinutes: next ? toMinutes(next.startTime) - minute : null,
    studySubjectId: today.find((slot) => !isBusy(slot) && isNow(slot))?.subjectId ?? null,
  };
}

/** One day's slots in order, with the free time between them. */
export function planDay<T extends TimetableSlot>(slots: T[], dayOfWeek: number): DayItem<T>[] {
  const items: DayItem<T>[] = [];
  let busyUntil: string | null = null;
  const day = slots
    .filter((slot) => slot.dayOfWeek === dayOfWeek)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  for (const slot of day) {
    if (busyUntil && toMinutes(slot.startTime) - toMinutes(busyUntil) >= MIN_GAP_MINUTES) {
      items.push({ kind: 'free', startTime: busyUntil, endTime: slot.startTime });
    }
    items.push({ kind: 'slot', slot });
    if (!busyUntil || slot.endTime > busyUntil) busyUntil = slot.endTime;
  }
  return items;
}

/** Slots at the same time as `slot`. Touching ends do not count. */
export function findOverlaps<T extends TimetableSlot>(
  slot: SlotTime & { id?: string },
  slots: T[]
): T[] {
  return slots.filter(
    (other) =>
      other.id !== slot.id &&
      other.dayOfWeek === slot.dayOfWeek &&
      other.startTime < slot.endTime &&
      slot.startTime < other.endTime
  );
}
