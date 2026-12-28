import { CHART_PAPERS, PAPER_PARTS, PAPER_TYPES } from '@/constants/papers';
import type { Paper, PaperPart } from '@/types';

const FIRST_YEAR = 1980;

/** Rounded, for example 67 for 33.5 out of 50. */
export function percentOf({ marks, totalMarks }: Pick<Paper, 'marks' | 'totalMarks'>): number {
  return Math.round((marks / totalMarks) * 100);
}

/** "2024 Past paper, MCQ" */
export function paperName({ year, type, part }: Pick<Paper, 'year' | 'type' | 'part'>): string {
  const typeLabel = PAPER_TYPES.find((option) => option.value === type)?.label;
  const partLabel = PAPER_PARTS.find((option) => option.value === part)?.label;
  return `${year} ${typeLabel}, ${partLabel}`;
}

export interface PaperChart {
  part: PaperPart;
  label: string;
  /** Oldest first, at most CHART_PAPERS. */
  papers: Paper[];
}

/**
 * One chart per part, because MCQ and written marks are not comparable. A
 * single paper shows no change over time, so it gets no chart.
 */
export function chartPapers(papers: Paper[]): PaperChart[] {
  const sorted = [...papers].sort((a, b) => a.doneAt.localeCompare(b.doneAt));
  return PAPER_PARTS.map(({ value: part, label }) => ({
    part,
    label,
    papers: sorted.filter((paper) => paper.part === part).slice(-CHART_PAPERS),
  })).filter((chart) => chart.papers.length > 1);
}

type Checked =
  | { error: string }
  | { error: null; year: number; marks: number; totalMarks: number };

/** Reads the numbers typed into the paper form. */
export function checkPaper(
  typed: { year: string; marks: string; totalMarks: string },
  now: Date
): Checked {
  const year = readNumber(typed.year);
  const marks = readNumber(typed.marks);
  const totalMarks = readNumber(typed.totalMarks);
  // Model papers are printed for the coming exam year.
  const lastYear = now.getFullYear() + 2;

  if (year === null || !Number.isInteger(year) || year < FIRST_YEAR || year > lastYear) {
    return { error: `Enter a year from ${FIRST_YEAR} to ${lastYear}.` };
  }
  if (marks === null) return { error: 'Enter your marks.' };
  if (totalMarks === null || totalMarks === 0) return { error: 'Enter the total marks.' };
  if (marks > totalMarks) return { error: 'Your marks cannot be more than the total.' };
  return { error: null, year, marks, totalMarks };
}

/** A plain positive number such as "33.5" or "33,5", or null. */
function readNumber(text: string): number | null {
  const trimmed = text.trim().replace(',', '.');
  return /^\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : null;
}
