import fs from 'fs';
import path from 'path';
import { retrieveChunks } from '../src/lib/retrieval';
import { generateAnswer } from '../src/lib/generate';
import { judgeFaithfulness } from '../src/lib/judge';
import { computeHitRate, aggregateFaithfulness, computeRefusalAccuracy } from './scoring';
import type { GoldenItem, EvalRunResult } from '../src/lib/types';

function citationKey(chunk: { filePath: string; heading: string }): string {
  return `${chunk.filePath}#${chunk.heading}`;
}

export async function runEval(goldenSet: GoldenItem[], runLabel: string): Promise<EvalRunResult> {
  const hitRateItems: { expectedCitation: string; retrievedCitations: string[] }[] = [];
  const faithfulnessLabels: Awaited<ReturnType<typeof judgeFaithfulness>>[] = [];
  const refusalItems: { actualInsufficientContext: boolean }[] = [];
  const perItem: unknown[] = [];

  for (const item of goldenSet) {
    const chunks = await retrieveChunks(item.question, 5);
    const result = await generateAnswer(item.question, chunks);

    if (item.type === 'answerable') {
      const retrievedCitations = chunks.map(citationKey);
      hitRateItems.push({ expectedCitation: item.expectedCitation!, retrievedCitations });

      const citedChunkContents = chunks
        .filter((chunk) => result.citations.includes(citationKey(chunk)))
        .map((chunk) => chunk.content);
      const label = await judgeFaithfulness(item.question, result.answer, citedChunkContents);
      faithfulnessLabels.push(label);

      perItem.push({ id: item.id, type: item.type, retrievedCitations, answer: result, judge: label });
    } else {
      refusalItems.push({ actualInsufficientContext: result.insufficientContext });
      perItem.push({ id: item.id, type: item.type, answer: result });
    }
  }

  const evalResult: EvalRunResult = {
    runLabel,
    timestamp: new Date().toISOString(),
    retrievalHitRate: computeHitRate(hitRateItems),
    faithfulness: aggregateFaithfulness(faithfulnessLabels),
    refusalAccuracy: computeRefusalAccuracy(refusalItems),
    perItem,
  };

  const resultsDir = path.join(process.cwd(), 'eval', 'results');
  fs.mkdirSync(resultsDir, { recursive: true });
  const fileName = `${runLabel}-${evalResult.timestamp.replace(/[:.]/g, '-')}.json`;
  fs.writeFileSync(path.join(resultsDir, fileName), JSON.stringify(evalResult, null, 2));

  return evalResult;
}
