import { describe, it, expect, vi } from 'vitest';
import { POST } from './route';
import * as retrieval from '@/lib/retrieval';
import * as generate from '@/lib/generate';

function req(body: unknown) {
  return new Request('http://localhost/api/ask', { method: 'POST', body: JSON.stringify(body) });
}

describe('POST /api/ask', () => {
  it('returns 400 for an empty question without calling retrieval or generation', async () => {
    const retrievalSpy = vi.spyOn(retrieval, 'retrieveChunks');
    const res = await POST(req({ question: '' }));
    expect(res.status).toBe(400);
    expect(retrievalSpy).not.toHaveBeenCalled();
  });

  it('returns 400 for a question longer than 2000 characters', async () => {
    const res = await POST(req({ question: 'a'.repeat(2001) }));
    expect(res.status).toBe(400);
  });

  it('returns the AnswerResult JSON for a valid question', async () => {
    vi.spyOn(retrieval, 'retrieveChunks').mockResolvedValue([]);
    vi.spyOn(generate, 'generateAnswer').mockResolvedValue({ answer: '', citations: [], insufficientContext: true });
    const res = await POST(req({ question: 'What is the App Router?' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ answer: '', citations: [], insufficientContext: true });
  });
});
