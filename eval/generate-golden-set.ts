import { createAnthropic } from '@ai-sdk/anthropic';
import { generateObject } from 'ai';
import { z } from 'zod';
import fs from 'fs';
import { loadEnv } from '../src/lib/env';
import { getDb } from '../src/lib/db';
import type { GoldenItem } from '../src/lib/types';

const anthropic = createAnthropic({ apiKey: loadEnv().anthropicApiKey });

// Topics outside the ingested corpus (the App Router "Getting Started" guide
// only), used to generate plausible-sounding questions the app should refuse.
const OUT_OF_SCOPE_TOPICS = [
  'Pages Router data fetching with getServerSideProps',
  'Parallel Routes and the @slot convention',
  'Intercepting Routes with (..) segments',
  'Turbopack persistent caching configuration',
  'the Instrumentation file and OpenTelemetry setup',
  'Draft Mode for previewing unpublished content',
  'Server Actions progressive enhancement internals',
  'Internationalized routing with sub-path routing',
  'Multi-zones with assetPrefix',
  'Content Security Policy with nonces',
];

const QuestionAndAnswerSchema = z.object({
  question: z.string(),
  answer: z.string(),
});

const QuestionSchema = z.object({
  question: z.string(),
});

async function generateAnswerableItem(
  chunk: { filePath: string; heading: string; content: string },
  id: string,
): Promise<GoldenItem> {
  const { object } = await generateObject({
    model: anthropic('claude-sonnet-5-5'),
    schema: QuestionAndAnswerSchema,
    system:
      'Given a documentation passage, write one question the passage directly ' +
      'answers, and the correct answer to that question using only the passage.',
    prompt: `Passage:\n${chunk.content}`,
  });
  return {
    id,
    type: 'answerable',
    question: object.question,
    expectedCitation: `${chunk.filePath}#${chunk.heading}`,
    referenceAnswer: object.answer,
  };
}

async function generateRefuseItem(topic: string, id: string): Promise<GoldenItem> {
  const { object } = await generateObject({
    model: anthropic('claude-sonnet-5-5'),
    schema: QuestionSchema,
    system:
      'Write one plausible-sounding user question about the given topic, ' +
      'phrased the way a developer would actually ask it.',
    prompt: `Topic: ${topic}`,
  });
  return { id, type: 'should_refuse', question: object.question };
}

export async function generateCandidateGoldenSet(sampleSize: number): Promise<GoldenItem[]> {
  const db = getDb();
  const rows = await db`
    SELECT file_path, heading, content FROM doc_chunks
    ORDER BY random() LIMIT ${sampleSize}
  `;

  const answerable: GoldenItem[] = [];
  for (let i = 0; i < rows.length; i++) {
    answerable.push(
      await generateAnswerableItem(
        { filePath: rows[i].file_path, heading: rows[i].heading, content: rows[i].content },
        `a${i + 1}`,
      ),
    );
  }

  const refuse: GoldenItem[] = [];
  for (let i = 0; i < OUT_OF_SCOPE_TOPICS.length; i++) {
    refuse.push(await generateRefuseItem(OUT_OF_SCOPE_TOPICS[i], `r${i + 1}`));
  }

  const combined = [...answerable, ...refuse];
  fs.writeFileSync('eval/golden-set.draft.json', JSON.stringify(combined, null, 2));
  return combined;
}

async function main() {
  const items = await generateCandidateGoldenSet(40);
  console.log(`Wrote ${items.length} candidate golden-set items to eval/golden-set.draft.json`);
}

main();
