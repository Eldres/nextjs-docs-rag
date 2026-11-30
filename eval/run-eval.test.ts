import { describe, it, expect, vi } from 'vitest';
import fs from 'fs';
import { runEval } from './run-eval';
import * as retrieval from '../src/lib/retrieval';
import * as generate from '../src/lib/generate';
import * as judge from '../src/lib/judge';

describe('runEval', () => {
  it('scores an answerable item via hit-rate and faithfulness, and a should_refuse item via refusal accuracy', async () => {
    vi.spyOn(fs, 'mkdirSync').mockImplementation(() => undefined);
    vi.spyOn(fs, 'writeFileSync').mockImplementation(() => undefined);
    vi.spyOn(retrieval, 'retrieveChunks').mockResolvedValue([
      { filePath: 'docs/a.mdx', heading: 'H', content: 'c', similarity: 0.9 },
    ]);
    vi.spyOn(generate, 'generateAnswer')
      .mockResolvedValueOnce({ answer: 'ans', citations: ['docs/a.mdx#H'], insufficientContext: false })
      .mockResolvedValueOnce({ answer: '', citations: [], insufficientContext: true });
    vi.spyOn(judge, 'judgeFaithfulness').mockResolvedValue({ ok: true, label: 'grounded' });

    const result = await runEval([
      { id: 'q1', type: 'answerable', question: 'x', expectedCitation: 'docs/a.mdx#H', referenceAnswer: 'ans' },
      { id: 'q2', type: 'should_refuse', question: 'y' },
    ], 'baseline');

    expect(result.retrievalHitRate).toBe(1);
    expect(result.faithfulness.rate).toBe(1);
    expect(result.refusalAccuracy).toBe(1);
    expect(result.runLabel).toBe('baseline');
  });
});
