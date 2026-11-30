import { describe, it, expect } from 'vitest';
import { computeHitRate, aggregateFaithfulness, computeRefusalAccuracy } from './scoring';

describe('computeHitRate', () => {
  it('returns the fraction of items whose expected citation is in the retrieved set', () => {
    const rate = computeHitRate([
      { expectedCitation: 'a#h', retrievedCitations: ['a#h', 'b#h'] },
      { expectedCitation: 'c#h', retrievedCitations: ['b#h'] },
    ]);
    expect(rate).toBe(0.5);
  });

  it('returns 0 for an empty item list rather than NaN', () => {
    expect(computeHitRate([])).toBe(0);
  });
});

describe('aggregateFaithfulness', () => {
  it('excludes judge errors from the denominator of rate', () => {
    const result = aggregateFaithfulness([
      { ok: true, label: 'grounded' },
      { ok: true, label: 'hallucinated' },
      { ok: false, error: 'boom' },
    ]);
    expect(result).toEqual({ grounded: 1, partial: 0, hallucinated: 1, errorCount: 1, rate: 0.5 });
  });
});

describe('computeRefusalAccuracy', () => {
  it('returns the fraction of should-refuse items that actually refused', () => {
    const rate = computeRefusalAccuracy([
      { actualInsufficientContext: true },
      { actualInsufficientContext: false },
    ]);
    expect(rate).toBe(0.5);
  });
});
