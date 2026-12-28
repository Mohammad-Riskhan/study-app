import { prepareDatabase } from '@/db/client';
import { openTestDatabase } from '@/testing/test-database';
import type { SlotInput } from '@/types';

import { createExamRepository } from './exam.repository';
import { createSlotRepository } from './slot.repository';
import { createSubjectRepository } from './subject.repository';
import { createUnitRepository } from './unit.repository';

/** A database with Physics (id-1) and its units Mechanics (id-2) and Waves (id-3). */
async function setUp() {
  const db = openTestDatabase();
  await prepareDatabase(db);
  let nextId = 0;
  const stamp = { newId: () => `id-${++nextId}`, now: () => '2026-12-24T00:00:00.000Z' };
  const subjects = createSubjectRepository(db, stamp);
  const units = createUnitRepository(db, stamp);
  await subjects.create({ name: 'Physics', color: '#3B82F6' });
  await units.addMany('id-1', ['Mechanics', 'Waves']);
  return {
    subjects,
    units,
    exams: createExamRepository(db, stamp),
    slots: createSlotRepository(db, stamp),
  };
}

const termTest = {
  subjectId: 'id-1',
  title: 'Term test',
  type: 'term_test',
  examDate: '2027-01-10T03:00:00.000Z',
  location: '',

} as const;
const examInput = (unitIds: string[]) => ({ ...termTest, unitIds });

const tuition: SlotInput = {
  type: 'tuition',
  subjectId: 'id-1',
  title: '',
  dayOfWeek: 1,
  startTime: '16:00',
  endTime: '18:00',
  location: 'Hall B',
};

describe('exam repository', () => {
  it('tracks revision separately for each exam', async () => {
    const { exams } = await setUp();
    await exams.create(examInput(['id-2', 'id-3']));
    await exams.create({ ...examInput(['id-2']), title: 'Final', type: 'final' });
    await exams.setRevised('id-4', 'id-2', true);

    const [first, second] = await exams.list();
    expect(first.units.map((unit) => [unit.name, unit.isRevised])).toEqual([
      ['Mechanics', true],
      ['Waves', false],
    ]);
    expect(second.units.map((unit) => unit.isRevised)).toEqual([false]);
  });

  it('keeps revised units revised when the exam is edited', async () => {
    const { exams } = await setUp();
    await exams.create(examInput(['id-2']));
    await exams.setRevised('id-4', 'id-2', true);
    await exams.update('id-4', examInput(['id-2', 'id-3']));
    expect((await exams.findById('id-4'))!.units).toMatchObject([
      { name: 'Mechanics', isRevised: true },
      { name: 'Waves', isRevised: false },
    ]);
    await exams.update('id-4', examInput(['id-3']));
    expect((await exams.findById('id-4'))!.units).toMatchObject([{ name: 'Waves' }]);
  });

  it('saves nothing if one unit is invalid', async () => {
    const { exams } = await setUp();
    await expect(exams.create(examInput(['id-2', 'missing']))).rejects.toThrow('FOREIGN KEY');
    expect(await exams.list()).toEqual([]);
  });

  it('restores a deleted exam with its progress', async () => {
    const { exams } = await setUp();
    await exams.create(examInput(['id-2', 'id-3']));
    await exams.setRevised('id-4', 'id-3', true);
    await exams.snoozeUnit('id-4', 'id-2', '2026-12-24T02:00:00.000Z');
    const before = (await exams.findById('id-4'))!;
    await exams.remove('id-4');
    expect(await exams.findById('id-4')).toBeNull();
    await exams.restore(before);
    expect(await exams.findById('id-4')).toEqual(before);
  });

  it('drops a unit from exams when the unit is deleted', async () => {
    const { exams, units } = await setUp();
    await exams.create(examInput(['id-2', 'id-3']));
    await units.remove('id-2');
    expect((await exams.findById('id-4'))!.units).toMatchObject([{ name: 'Waves' }]);
  });
});

describe('slot repository', () => {
  it('lists slots through the week, with or without a subject', async () => {
    const { slots } = await setUp();
    await slots.create(tuition);
    await slots.create({
      ...tuition,
      type: 'school',
      subjectId: null,
      startTime: '07:30',
      endTime: '13:30',
    });
    expect(await slots.list()).toMatchObject([
      { type: 'school', subjectName: null },
      { type: 'tuition', subjectName: 'Physics' },
    ]);
  });

  it('rejects slots that break the rules', async () => {
    const { slots } = await setUp();
    await expect(slots.create({ ...tuition, endTime: '16:00' })).rejects.toThrow('CHECK');
    await expect(slots.create({ ...tuition, subjectId: null })).rejects.toThrow('CHECK');
  });

  it('updates, deletes and restores a slot', async () => {
    const { slots } = await setUp();
    await slots.create(tuition);
    await slots.update('id-4', { ...tuition, dayOfWeek: 3 });
    const [slot] = await slots.list();
    expect(slot.dayOfWeek).toBe(3);
    await slots.remove('id-4');
    expect(await slots.list()).toEqual([]);
    await slots.restore(slot);
    expect(await slots.list()).toEqual([slot]);
  });
});

it('counts and deletes everything under a subject', async () => {
  const { exams, slots, subjects } = await setUp();
  await exams.create(examInput(['id-2']));
  await slots.create(tuition);
  expect(await subjects.countContents('id-1')).toEqual({
    units: 2,
    tasks: 0,
    exams: 1,
    slots: 1,
    sessions: 0,
    papers: 0,
  });
  await subjects.remove('id-1');
  expect(await exams.list()).toEqual([]);
  expect(await slots.list()).toEqual([]);
});
