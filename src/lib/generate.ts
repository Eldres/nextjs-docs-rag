import { createAnthropic } from '@ai-sdk/anthropic';
import { generateObject } from 'ai';
import { z } from 'zod';
import { loadEnv } from './env';
import type { AnswerResult, RetrievedChunk } from './types';

const anthropic = createAnthropic({ apiKey: loadEnv().anthropicApiKey });

const AnswerSchema = z.object({
  insufficientContext: z.boolean(),
  answer: z.string(),
  citations: z.array(z.string()),
});

function citationKey(chunk: RetrievedChunk): string {
  return `${chunk.filePath}#${chunk.heading}`;
}

export async function generateAnswer(
  question: string,
  chunks: RetrievedChunk[],
): Promise<AnswerResult> {
  if (chunks.length === 0) {
    return { answer: '', citations: [], insufficientContext: true };
  }

  const passages = chunks
    .map((chunk) => `[${citationKey(chunk)}]\n${chunk.content}`)
    .join('\n\n');

  const { object } = await generateObject({
    model: anthropic('claude-sonnet-5-5'),
    schema: AnswerSchema,
    system:
      'Answer only from the supplied passages, each labeled with its citation key. ' +
      'Cite every claim using the exact citation key(s) it came from. ' +
      "If the passages don't support a confident answer, set insufficientContext to " +
      'true and leave answer empty.',
    prompt: `Passages:\n${passages}\n\nQuestion: ${question}`,
  });

  return {
    answer: object.answer,
    citations: object.citations,
    insufficientContext: object.insufficientContext,
  };
}
