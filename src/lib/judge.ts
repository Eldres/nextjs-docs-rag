import { createAnthropic } from '@ai-sdk/anthropic';
import { generateObject } from 'ai';
import { z } from 'zod';
import { loadEnv } from './env';
import type { JudgeResult } from './types';

const anthropic = createAnthropic({ apiKey: loadEnv().anthropicApiKey });

const JudgeSchema = z.object({
  label: z.enum(['grounded', 'partial', 'hallucinated']),
  rationale: z.string(),
});

export async function judgeFaithfulness(
  question: string,
  answer: string,
  citedChunkContents: string[],
): Promise<JudgeResult> {
  try {
    const { object } = await generateObject({
      model: anthropic('claude-opus-5-5'),
      schema: JudgeSchema,
      system:
        "Judge whether an answer's claims are supported by its cited passages. " +
        "Label 'grounded' if every claim in the answer is supported by the cited " +
        "passages, 'partial' if some but not all claims are supported, " +
        "'hallucinated' if the answer makes claims the passages don't support.",
      prompt:
        `Question: ${question}\n\nAnswer: ${answer}\n\n` +
        `Cited passages:\n${citedChunkContents.join('\n\n')}`,
    });
    return { ok: true, label: object.label };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}
