import { fetchDocsAtCommit, parseMdxIntoChunks } from './mdx-parser';
import { embedText } from './embeddings';
import { getDb, truncateChunks, insertChunks } from './db';
import type { Chunk, EmbeddedChunk } from './types';

// Gemini's free tier caps embedding calls at 100 requests/minute. Embedding
// every chunk in parallel exhausts that quota almost immediately, so chunks
// are embedded in small batches with a pause between batches to stay under it.
const EMBED_BATCH_SIZE = 8;
const EMBED_BATCH_DELAY_MS = 6000;

async function embedChunksThrottled(chunks: Chunk[]): Promise<EmbeddedChunk[]> {
  const embedded: EmbeddedChunk[] = [];
  for (let i = 0; i < chunks.length; i += EMBED_BATCH_SIZE) {
    const batch = chunks.slice(i, i + EMBED_BATCH_SIZE);
    const batchEmbeddings = await Promise.all(
      batch.map(async (chunk) => ({ ...chunk, embedding: await embedText(chunk.content) })),
    );
    embedded.push(...batchEmbeddings);
    if (i + EMBED_BATCH_SIZE < chunks.length) {
      await new Promise((resolve) => setTimeout(resolve, EMBED_BATCH_DELAY_MS));
    }
  }
  return embedded;
}

export async function runIngest(commitSha: string): Promise<{ chunkCount: number }> {
  const files = await fetchDocsAtCommit(commitSha);
  const chunks = files.flatMap((file) => parseMdxIntoChunks(file.filePath, file.rawMdx));

  const embeddedChunks = await embedChunksThrottled(chunks);

  const db = getDb();
  await truncateChunks(db);
  await insertChunks(db, embeddedChunks);

  return { chunkCount: embeddedChunks.length };
}
