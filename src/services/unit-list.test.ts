import { parseUnitList } from './unit-list';

describe('parseUnitList', () => {
  it('reads one unit per line and ignores blank lines', () => {
    expect(parseUnitList('Mechanics\r\n\n  Waves  \n')).toEqual(['Mechanics', 'Waves']);
  });

  it('removes list markers but keeps numbers that belong to the name', () => {
    expect(parseUnitList('1. Mechanics\n2) Waves\n- Optics\n• Heat\n3D vectors')).toEqual([
      'Mechanics',
      'Waves',
      'Optics',
      'Heat',
      '3D vectors',
    ]);
  });

  it('skips repeats and existing units, ignoring case', () => {
    expect(parseUnitList('waves\nHeat\nHEAT', ['Waves'])).toEqual(['Heat']);
  });
});
