/**
 * A made-up student with three A/L subjects. Days are counted from today, so
 * the app always looks in use.
 */
export const SAMPLE_SUBJECTS = [
  {
    name: 'Physics',
    color: '#3B82F6',
    units: ['Measurement', 'Mechanics', 'Oscillations and waves', 'Thermal physics', 'Electronics'],
    weak: ['Oscillations and waves'],
  },
  {
    name: 'Chemistry',
    color: '#10B981',
    units: ['Atomic structure', 'Chemical bonding', 'Energetics', 'Organic chemistry'],
    weak: ['Organic chemistry'],
  },
  {
    name: 'Combined Maths',
    color: '#8B5CF6',
    units: ['Algebra', 'Trigonometry', 'Calculus', 'Statics', 'Dynamics'],
    weak: ['Statics'],
  },
] as const;

export const SAMPLE_TASKS = [
  {
    subject: 'Physics',
    title: 'Finish mechanics tute',
    inDays: 1,
    priority: 'medium',
    minutes: 45,
    isDone: false,
  },
  {
    subject: 'Combined Maths',
    title: 'Integration questions 1 to 10',
    inDays: 3,
    priority: 'high',
    minutes: 60,
    isDone: false,
  },
  {
    subject: 'Chemistry',
    title: 'Make short notes on bonding',
    inDays: 6,
    priority: 'low',
    minutes: 30,
    isDone: false,
  },
  {
    subject: 'Physics',
    title: 'Read the electronics chapter',
    inDays: 0,
    priority: 'medium',
    minutes: 30,
    isDone: true,
  },
] as const;

/** `revised` units are already ticked off. */
export const SAMPLE_EXAMS = [
  {
    subject: 'Physics',
    title: 'Third term test',
    type: 'term_test',
    inDays: 9,
    revised: ['Measurement', 'Mechanics'],
  },
  { subject: 'Combined Maths', title: 'Final A/L', type: 'final', inDays: 200, revised: ['Algebra'] },
] as const;

export const SAMPLE_TUITION = [
  { subject: 'Physics', day: 6, start: '08:00', end: '11:00' },
  { subject: 'Chemistry', day: 0, start: '14:00', end: '17:00' },
  { subject: 'Combined Maths', day: 3, start: '15:30', end: '18:00' },
] as const;

export const SAMPLE_PAPERS = [
  { subject: 'Physics', year: 2020, part: 'mcq', marks: 24, total: 50, daysAgo: 40 },
  { subject: 'Physics', year: 2021, part: 'mcq', marks: 28, total: 50, daysAgo: 26 },
  { subject: 'Physics', year: 2022, part: 'mcq', marks: 27, total: 50, daysAgo: 12 },
  { subject: 'Physics', year: 2023, part: 'mcq', marks: 34, total: 50, daysAgo: 1 },
  { subject: 'Physics', year: 2022, part: 'written', marks: 41, total: 100, daysAgo: 20 },
  { subject: 'Physics', year: 2023, part: 'written', marks: 52, total: 100, daysAgo: 5 },
] as const;

export const SAMPLE_SESSIONS = [
  { subject: 'Physics', daysAgo: 0, minutes: 25 },
  { subject: 'Physics', daysAgo: 1, minutes: 45 },
  { subject: 'Combined Maths', daysAgo: 1, minutes: 60 },
  { subject: 'Combined Maths', daysAgo: 2, minutes: 45 },
  { subject: 'Chemistry', daysAgo: 3, minutes: 25 },
] as const;

/** How long ago the sample student started using the app. */
export const SAMPLE_START_DAYS = 21;
