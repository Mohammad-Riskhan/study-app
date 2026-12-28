import { CHART_PAPERS } from '@/constants/papers';
import { makePaper } from '@/testing/fixtures';

import { chartPapers, checkPaper, paperName, percentOf } from './papers';

const now = new Date(2026, 11, 28);
const typed = { year: '2024', marks: '33.5', totalMarks: '50' };

it('names a paper and works out its percentage', () => {
  expect(paperName(makePaper())).toBe('2024 Past paper, MCQ');
  expect(percentOf({ marks: 33.5, totalMarks: 50 })).toBe(67);
});

describe('chartPapers', () => {
  it('keeps parts apart, oldest first, and skips parts with one paper', () => {
    const papers = [
      makePaper({ id: 'new', doneAt: '2026-12-20T00:00:00.000Z' }),
      makePaper({ id: 'old', doneAt: '2026-11-20T00:00:00.000Z' }),
      makePaper({ id: 'essay', part: 'written' }),
    ];
    const charts = chartPapers(papers);
    expect(charts.map(({ part }) => part)).toEqual(['mcq']);
    expect(charts[0].papers.map(({ id }) => id)).toEqual(['old', 'new']);
  });

  it('shows only the latest papers', () => {
    const papers = Array.from({ length: CHART_PAPERS + 3 }, (_, index) =>
      makePaper({ id: `${index}`, doneAt: new Date(2026, 0, index + 1).toISOString() })
    );
    const [chart] = chartPapers(papers);
    expect(chart.papers).toHaveLength(CHART_PAPERS);
    expect(chart.papers[0].id).toBe('3');
  });
});

describe('checkPaper', () => {
  it('reads the numbers, with a decimal point or comma', () => {
    const expected = { error: null, year: 2024, marks: 33.5, totalMarks: 50 };
    expect(checkPaper(typed, now)).toEqual(expected);
    expect(checkPaper({ ...typed, marks: ' 33,5 ' }, now)).toEqual(expected);
  });

  it.each([
    [{ year: '24' }, /^Enter a year/],
    [{ year: '2024.5' }, /^Enter a year/],
    [{ marks: '' }, /^Enter your marks/],
    [{ marks: '-1' }, /^Enter your marks/],
    [{ totalMarks: '0' }, /^Enter the total/],
    [{ marks: '51' }, /cannot be more/],
  ])('refuses %j', (change, message) => {
    expect(checkPaper({ ...typed, ...change }, now).error).toMatch(message);
  });
});
