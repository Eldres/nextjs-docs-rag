import { describe, it, expect, vi } from 'vitest';
import { generateAnswer } from './generate';
import * as aiSdk from 'ai';

vi.mock('ai', { spy: true });

describe('generateAnswer', () => {
  it('returns insufficientContext=true without calling the model when given zero chunks', async () => {
    const spy = vi.spyOn(aiSdk, 'generateObject');
    const result = await generateAnswer('What is the App Router?', []);
    expect(result).toEqual({ answer: '', citations: [], insufficientContext: true });
    expect(spy).not.toHaveBeenCalled();
  });

  it('returns the model-produced answer and citations when chunks are provided', async () => {
    vi.spyOn(aiSdk, 'generateObject').mockResolvedValue({
      object: { insufficientContext: false, answer: 'It is a routing paradigm.', citations: ['docs/a.mdx#App Router'] },
    } as any);
    const chunks = [{ filePath: 'docs/a.mdx', heading: 'App Router', content: '...', id: '1', similarity: 0.9 }];
    const result = await generateAnswer('What is the App Router?', chunks as any);
    expect(result.insufficientContext).toBe(false);
    expect(result.citations).toEqual(['docs/a.mdx#App Router']);
  });
});
