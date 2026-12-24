import { makeExam, makeExamUnit, makeSlot, makeTask } from '@/testing/fixtures';

import { getNextAction, type PlanData, scoreExamUnit, scoreTask } from './next-action';
import { getDaySituation } from './timetable';

const now = new Date(2026, 11, 24, 10, 0); // Thursday, 10 AM
const at = (days: number, hour = 18) => new Date(2026, 11, 24 + days, hour).toISOString();
const noClasses = { freeMinutes: null, studySubjectId: null };

const next = (data: Partial<PlanData>, time = now) =>
  getNextAction(time, { tasks: [], exams: [], slots: [], ...data });
/** The id of the chosen task, unit or slot. */
const pick = (data: Partial<PlanData>, time = now) => {
  const action = next(data, time);
  if (!action) return null;
  if (action.kind === 'task') return action.task.id;
  return action.kind === 'unit' ? action.unit.unitId : action.slot.id;
};

describe('the example in docs/spec.md, section 3.1', () => {
  const tute = makeTask({ id: 'tute', dueDate: at(1), estimateMinutes: 45 });
  const chemistry = makeExam({
    subjectId: 'chemistry',
    examDate: at(8, 8),
    createdAt: at(-8, 8),
    units: [makeExamUnit(), makeExamUnit()],
  });
  const slots = [makeSlot()];

  it('scores the tute 80 and the Chemistry unit 55, and shows the tute', () => {
    const situation = getDaySituation(now, slots);
    expect(scoreTask(tute, now, situation)).toBe(80);
    expect(scoreExamUnit(chemistry, now, situation)).toBe(55);
    expect(next({ tasks: [tute], exams: [chemistry], slots })).toMatchObject({
      kind: 'task',
      task: { id: 'tute' },
      reason: expect.stringMatching(/^Due tomorrow, and you’re free until 2:00/),
    });
  });
});

describe('scoreTask', () => {
  it.each([
    ['overdue', at(-1), 110],
    ['earlier today', at(0, 9), 110],
    ['today', at(0), 90],
    ['tomorrow', at(1), 70],
    ['in 3 days', at(3), 50],
    ['in 7 days', at(7), 30],
    ['in 8 days', at(8), 15],
  ])('scores a medium task due %s', (_, dueDate, points) => {
    expect(scoreTask(makeTask({ dueDate }), now, noClasses)).toBe(points);
  });

  it('counts days by the calendar, not by 24 hours', () => {
    const lateEvening = new Date(2026, 11, 24, 23, 50);
    expect(scoreTask(makeTask({ dueDate: at(1, 0) }), lateEvening, noClasses)).toBe(70);
  });
});

describe('scoreExamUnit', () => {
  it.each([
    [1, 90],
    [3, 70],
    [7, 50],
    [14, 30],
    [15, 10],
  ])('scores an exam %i days away', (days, points) => {
    // Added just now, so the student cannot be behind yet.
    const exam = makeExam({ examDate: at(days), createdAt: now.toISOString() });
    expect(scoreExamUnit(exam, now, noClasses)).toBe(points);
  });
});

describe('classes', () => {
  const urgent = makeTask({ id: 'urgent', dueDate: at(-1) });

  it('come first while in progress and from 15 minutes before', () => {
    const data = { tasks: [urgent], slots: [makeSlot()] };
    expect(pick(data, new Date(2026, 11, 24, 13, 44))).toBe('urgent');
    expect(pick(data, new Date(2026, 11, 24, 13, 45))).toBe('slot');
    expect(pick(data, new Date(2026, 11, 24, 15, 59))).toBe('slot');
    expect(pick(data, new Date(2026, 11, 24, 16, 0))).toBe('urgent');
  });

  it('are ignored on other days', () => {
    expect(pick({ slots: [makeSlot({ dayOfWeek: 5 })] }, new Date(2026, 11, 24, 15))).toBeNull();
  });
});

describe('free time and self-study', () => {
  it('prefers a task that fits before the next class', () => {
    const long = makeTask({ id: 'long', dueDate: at(1, 12), estimateMinutes: 120 });
    const short = makeTask({ id: 'short', dueDate: at(1, 18), estimateMinutes: 30 });
    const slots = [makeSlot({ startTime: '11:00', endTime: '12:00' })];
    expect(pick({ tasks: [long, short] })).toBe('long');
    expect(pick({ tasks: [long, short], slots })).toBe('short');
  });

  it('prefers the subject of the current self-study slot', () => {
    const maths = makeTask({ id: 'maths', subjectId: 'maths', dueDate: at(1, 18) });
    const physics = makeTask({ id: 'physics', dueDate: at(1, 12) });
    const slots = [
      makeSlot({ type: 'self_study', subjectId: 'maths', startTime: '09:00', endTime: '11:00' }),
    ];
    expect(pick({ tasks: [maths, physics], slots })).toBe('maths');
  });
});

describe('exam units', () => {
  const units = [
    makeExamUnit({ unitId: 'first', position: 1 }),
    makeExamUnit({ unitId: 'weak', position: 3, confidence: 'weak' }),
  ];

  it('suggests weak units first, then syllabus order', () => {
    expect(pick({ exams: [makeExam({ units })] })).toBe('weak');
    const revised = units.map((unit) => ({ ...unit, isRevised: unit.unitId === 'weak' }));
    expect(pick({ exams: [makeExam({ units: revised })] })).toBe('first');
  });

  it('skips units set aside, and past exams', () => {
    const aside = units.map((unit) => ({
      ...unit,
      snoozedUntil: unit.unitId === 'weak' ? at(0, 12) : null,
    }));
    expect(pick({ exams: [makeExam({ units: aside })] })).toBe('first');
    expect(pick({ exams: [makeExam({ units, examDate: at(0, 9) })] })).toBeNull();
  });

  it('says when the student is behind', () => {
    expect(next({ exams: [makeExam({ examDate: at(8), units })] })?.reason).toBe(
      'Term test in 8 days, and you’re behind on revision'
    );
  });
});

describe('tasks', () => {
  it('breaks ties by due date, then by age', () => {
    const early = makeTask({ id: 'early', dueDate: at(0, 12) });
    const late = makeTask({ id: 'late', dueDate: at(0, 20) });
    expect(pick({ tasks: [late, early] })).toBe('early');

    const newer = makeTask({ id: 'newer', createdAt: '2026-12-02T00:00:00.000Z' });
    const older = makeTask({ id: 'older', createdAt: '2026-12-01T00:00:00.000Z' });
    expect(pick({ tasks: [newer, older] })).toBe('older');
  });

  it('skips completed tasks and tasks set aside until later', () => {
    const tasks = [
      makeTask({ id: 'done', dueDate: at(-1), completedAt: at(-1) }),
      makeTask({ id: 'not now', dueDate: at(-1), snoozedUntil: at(0, 12) }),
      makeTask({ id: 'left', dueDate: at(5) }),
    ];
    expect(pick({ tasks })).toBe('left');
    expect(pick({ tasks: [makeTask({ id: 'back', snoozedUntil: at(0, 9) })] })).toBe('back');
    expect(next({})).toBeNull();
  });

  it.each([
    [makeTask({ dueDate: at(1) }), 'Due tomorrow'],
    [makeTask({ dueDate: at(4), priority: 'high' }), 'High priority, due in 4 days'],
    [makeTask({ dueDate: at(-1) }), 'Was due yesterday'],
    [makeTask({ dueDate: at(-3) }), 'Was due 3 days ago'],
  ])('explains the choice', (task, reason) => {
    expect(next({ tasks: [task] })?.reason).toBe(reason);
  });
});
