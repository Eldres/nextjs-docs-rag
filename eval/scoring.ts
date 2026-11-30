import type { JudgeResult } from '../src/lib/types';

export function computeHitRate(
  items: { expectedCitation: string; retrievedCitations: string[] }[],
): number {
  if (items.length === 0) return 0;
  const hits = items.filter((item) => item.retrievedCitations.includes(item.expectedCitation));
  return hits.length / items.length;
}

export function aggregateFaithfulness(labels: JudgeResult[]): {
  grounded: number;
  partial: number;
  hallucinated: number;
  errorCount: number;
  rate: number;
} {
  const grounded = labels.filter((l) => l.ok && l.label === 'grounded').length;
  const partial = labels.filter((l) => l.ok && l.label === 'partial').length;
  const hallucinated = labels.filter((l) => l.ok && l.label === 'hallucinated').length;
  const errorCount = labels.filter((l) => !l.ok).length;
  const denominator = labels.length - errorCount;
  const rate = denominator === 0 ? 0 : grounded / denominator;
  return { grounded, partial, hallucinated, errorCount, rate };
}

export function computeRefusalAccuracy(
  items: { actualInsufficientContext: boolean }[],
): number {
  if (items.length === 0) return 0;
  const refused = items.filter((item) => item.actualInsufficientContext).length;
  return refused / items.length;
}
