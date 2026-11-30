import { describe, it, expect, vi } from 'vitest';
import { rerankChunks } from './rerank';
import * as aiSdk from 'ai';

vi.mock('ai', { spy: true });

describe('rerankChunks', () => {
  it('returns the topK candidates ordered by the model-produced relevance scores', async () => {
    vi.spyOn(aiSdk, 'generateObject').mockResolvedValue({ object: { scores: [0.2, 0.9] } } as any);
    const candidates = [
      { id: '1', filePath: 'a', heading: 'A', content: 'a', similarity: 0.5 },
      { id: '2', filePath: 'b', heading: 'B', content: 'b', similarity: 0.4 },
    ];
    const result = await rerankChunks('q', candidates as any, 1);
    expect(result).toHaveLength(1);
    expect((result[0] as any).id).toBe('2');
  });
});
