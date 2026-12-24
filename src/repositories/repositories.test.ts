import { prepareDatabase } from '@/db/client';
import { openTestDatabase } from '@/testing/test-database';
import { DuplicateSubjectError } from '@/types/errors';

import { createSubjectRepository } from './subject.repository';
import { createUnitRepository } from './unit.repository';

async function setUp() {
  const db = openTestDatabase();
  await prepareDatabase(db);
  let nextId = 0;
  const stamp = { newId: () => `id-${++nextId}`, now: () => '2026-12-24T00:00:00.000Z' };
  return {
    db,
    subjects: createSubjectRepository(db, stamp),
    units: createUnitRepository(db, stamp),
  };
}

const physics = { name: 'Physics', color: '#3B82F6' };
const chemistry = { name: 'Chemistry', color: '#10B981' };

describe('subject repository', () => {
  it('lists subjects by name with unit counts', async () => {
    const { subjects, units } = await setUp();
    await subjects.create(physics);
    await subjects.create(chemistry);
    await units.addMany('id-1', ['Mechanics', 'Waves']);
    const [mechanics] = await units.listBySubject('id-1');
    await units.setConfidence(mechanics.id, 'weak');

    expect(await subjects.list()).toMatchObject([
      { name: 'Chemistry', unitCount: 0, weakUnitCount: 0 },
      { name: 'Physics', unitCount: 2, weakUnitCount: 1 },
    ]);
  });

  it('rejects a name that differs only in case', async () => {
    const { subjects } = await setUp();
    await subjects.create(physics);
    await expect(subjects.create({ ...physics, name: 'PHYSICS' })).rejects.toThrow(
      DuplicateSubjectError
    );
  });

  it('allows a subject to change the case of its own name, but not take another', async () => {
    const { subjects } = await setUp();
    await subjects.create(physics);
    await subjects.create(chemistry);

    await subjects.update('id-1', { ...physics, name: 'PHYSICS' });
    expect(await subjects.findById('id-1')).toMatchObject({ name: 'PHYSICS' });
    await expect(subjects.update('id-1', chemistry)).rejects.toThrow(DuplicateSubjectError);
  });

  it('deletes only its own units along with a subject', async () => {
    const { db, subjects, units } = await setUp();
    await subjects.create(physics);
    await subjects.create(chemistry);
    await units.addMany('id-1', ['Mechanics']);
    await units.addMany('id-2', ['Organic']);

    await subjects.remove('id-1');

    expect(await subjects.findById('id-1')).toBeNull();
    expect(await db.getAllAsync('SELECT name FROM units')).toEqual([{ name: 'Organic' }]);
  });
});

describe('unit repository', () => {
  it('keeps the order given and adds later units at the end', async () => {
    const { subjects, units } = await setUp();
    await subjects.create(physics);
    await units.addMany('id-1', ['Waves', 'Mechanics']);
    await units.addMany('id-1', ['Electricity']);

    const list = await units.listBySubject('id-1');
    expect(list.map((unit) => unit.name)).toEqual(['Waves', 'Mechanics', 'Electricity']);
    expect(list.map((unit) => unit.confidence)).toEqual(['okay', 'okay', 'okay']);
  });

  it('adds nothing if the subject does not exist', async () => {
    const { db, units } = await setUp();
    await expect(units.addMany('missing', ['Waves'])).rejects.toThrow('FOREIGN KEY');
    expect(await db.getAllAsync('SELECT * FROM units')).toEqual([]);
  });

  it('removes a unit', async () => {
    const { subjects, units } = await setUp();
    await subjects.create(physics);
    await units.addMany('id-1', ['Waves', 'Mechanics']);
    const [waves] = await units.listBySubject('id-1');
    await units.remove(waves.id);
    expect(await units.listBySubject('id-1')).toMatchObject([{ name: 'Mechanics' }]);
  });
});
