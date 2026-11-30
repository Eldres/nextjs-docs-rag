import { describe, it, expect, vi } from 'vitest';
import { judgeFaithfulness } from './judge';
import * as aiSdk from 'ai';

vi.mock('ai', { spy: true });

describe('judgeFaithfulness', () => {
  it('returns ok:true with the model-produced label on a valid response', async () => {
    vi.spyOn(aiSdk, 'generateObject').mockResolvedValue({
      object: { label: 'grounded', rationale: 'matches passage' },
    } as any);
    const result = await judgeFaithfulness('q', 'a', ['passage text']);
    expect(result).toEqual({ ok: true, label: 'grounded' });
  });

  it('returns ok:false with an error message when the model call throws', async () => {
    vi.spyOn(aiSdk, 'generateObject').mockRejectedValue(new Error('schema validation failed'));
    const result = await judgeFaithfulness('q', 'a', ['passage text']);
    expect(result).toEqual({ ok: false, error: expect.stringContaining('schema validation failed') });
  });
});
