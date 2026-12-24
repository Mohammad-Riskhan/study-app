import { makeExam, makeExamUnit, makeSlot, makeTask } from '@/testing/fixtures';

import { summariseDay } from './day-summary';
import { getRevisionPace } from './revision-pace';
import { findOverlaps, getDaySituation, planDay, slotName } from './timetable';

const morning = makeSlot({ id: 'morning', type: 'school', startTime: '07:30', endTime: '13:30' });
const evening = makeSlot({ id: 'evening', startTime: '16:00', endTime: '18:00' });

describe('planDay', () => {
  it('sorts the day and shows free time between slots', () => {
    expect(planDay([evening, morning, makeSlot({ dayOfWeek: 1 })], 4)).toEqual([
      { kind: 'slot', slot: morning },
      { kind: 'free', startTime: '13:30', endTime: '16:00' },
      { kind: 'slot', slot: evening },
    ]);
  });

  it('does not invent free time inside a longer overlapping slot', () => {
    const short = makeSlot({ id: 'short', startTime: '08:00', endTime: '09:00' });
    const later = makeSlot({ id: 'later', startTime: '13:40', endTime: '14:40' });
    expect(planDay([morning, short, later], 4).map((item) => item.kind)).toEqual([
      'slot',
      'slot',
      'slot',
    ]);
  });
});

describe('findOverlaps', () => {
  const at = (startTime: string, endTime: string, id?: string) =>
    findOverlaps({ id, dayOfWeek: 4, startTime, endTime }, [morning, evening]).map(
      (slot) => slot.id
    );

  it('finds slots at the same time, but not touching ones or itself', () => {
    expect(at('13:00', '16:30')).toEqual(['morning', 'evening']);
    expect(at('13:30', '16:00')).toEqual([]);
    expect(at('07:30', '13:30', 'morning')).toEqual([]);
  });
});

describe('getDaySituation', () => {
  it('treats self-study as free time for its subject', () => {
    const study = makeSlot({ type: 'self_study', startTime: '14:00', endTime: '15:00' });
    expect(getDaySituation(new Date(2026, 11, 24, 14, 30), [study, evening])).toEqual({
      current: null,
      next: evening,
      freeMinutes: 90,
      studySubjectId: 'subject',
    });
  });
});

describe('slotName', () => {
  it('uses the title, then the subject, then the type', () => {
    expect(slotName({ type: 'tuition', title: 'Theory', subjectName: 'Physics' })).toBe('Theory');
    expect(slotName({ type: 'tuition', title: '', subjectName: 'Physics' })).toBe(
      'Physics tuition'
    );
    expect(slotName({ type: 'school', title: '', subjectName: null })).toBe('School');
  });
});

describe('getRevisionPace', () => {
  const units = (revised: number, total: number) =>
    Array.from({ length: total }, (_, index) => makeExamUnit({ isRevised: index < revised }));
  const pace = (revised: number, total: number) =>
    getRevisionPace(
      {
        createdAt: new Date(2026, 11, 16, 8).toISOString(),
        examDate: new Date(2027, 0, 1, 8).toISOString(),
        units: units(revised, total),
      },
      new Date(2026, 11, 24, 8) // half of the time has passed
    );

  it('works out how many units to revise a day', () => {
    expect(pace(5, 12)).toMatchObject({ left: 7, daysLeft: 8, perDay: 1, isBehind: true });
    expect(pace(0, 17)).toMatchObject({ perDay: 3 });
  });

  it('is behind only when less than half is done at half time', () => {
    expect(pace(5, 10).isBehind).toBe(false);
    expect(pace(4, 10).isBehind).toBe(true);
    expect(pace(0, 0).isBehind).toBe(false);
  });

  it('is not behind on an exam that was only just added', () => {
    const exam = {
      createdAt: new Date(2026, 11, 24, 8).toISOString(),
      examDate: new Date(2027, 0, 8, 8).toISOString(),
      units: units(0, 10),
    };
    expect(getRevisionPace(exam, new Date(2026, 11, 24, 20)).isBehind).toBe(false);
    expect(getRevisionPace(exam, new Date(2026, 11, 26, 8)).isBehind).toBe(true);
  });
});

describe('summariseDay', () => {
  it('counts tasks due, and names the next class and nearest exam', () => {
    const now = new Date(2026, 11, 24, 14, 0);
    const facts = summariseDay(now, {
      tasks: [
        makeTask({ dueDate: new Date(2026, 11, 24, 18).toISOString() }),
        makeTask({ dueDate: new Date(2026, 11, 20).toISOString() }),
        makeTask({ dueDate: new Date(2026, 11, 25).toISOString() }),
      ],
      exams: [
        makeExam({ title: 'Final', examDate: new Date(2027, 7, 1).toISOString() }),
        makeExam({ examDate: new Date(2027, 0, 1, 8).toISOString() }),
      ],
      slots: [evening],
    });
    expect(facts).toEqual([
      '2 tasks due',
      expect.stringMatching(/^Physics tuition at 4:00/),
      'Physics Term test in 8 days',
    ]);
  });
});
