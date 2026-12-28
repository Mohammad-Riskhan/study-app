import type { PaperPart, PaperType } from '@/types';

export const PAPER_TYPES: { value: PaperType; label: string }[] = [
  { value: 'past', label: 'Past paper' },
  { value: 'model', label: 'Model paper' },
  { value: 'term_test', label: 'Term test' },
];

export const PAPER_PARTS: { value: PaperPart; label: string }[] = [
  { value: 'mcq', label: 'MCQ' },
  { value: 'written', label: 'Structured and essay' },
  { value: 'full', label: 'Full paper' },
];

/** The most papers one chart shows, so the bars stay readable on a phone. */
export const CHART_PAPERS = 10;
