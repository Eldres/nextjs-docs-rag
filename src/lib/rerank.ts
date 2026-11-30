import { createAnthropic } from '@ai-sdk/anthropic';
import { generateObject } from 'ai';
import { z } from 'zod';
import { loadEnv } from './env';
import type { RetrievedChunk } from './types';

const anthropic = createAnthropic({ apiKey: loadEnv().anthropicApiKey });

const ScoresSchema = z.object({
  scores: z.array(z.number()),
});

export async function rerankChunks(
  question: string,
  candidates: RetrievedChunk[],
  topK: number,
): Promise<RetrievedChunk[]> {
  const { object } = await generateObject({
    model: anthropic('claude-sonnet-5-5'),
    schema: ScoresSchema,
    system:
      "Score each candidate passage's relevance to the question from 0 to 1. " +
      'Return one score per passage, in the same order the passages are given.',
    prompt:
      `Question: ${question}\n\n` +
      candidates.map((c, i) => `Passage ${i}:\n${c.content}`).join('\n\n'),
  });

  return candidates
    .map((chunk, i) => ({ chunk, score: object.scores[i] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((entry) => entry.chunk);
}
