import { getDb } from './db';
import { embedText } from './embeddings';
import { rerankChunks } from './rerank';
import type { RetrievedChunk } from './types';

export async function retrieveByEmbedding(embedding: number[], k: number): Promise<RetrievedChunk[]> {
  const db = getDb();
  const vectorLiteral = `[${embedding.join(',')}]`;
  const rows = await db`
    SELECT file_path, heading, content, 1 - (embedding <=> ${vectorLiteral}::vector) AS similarity
    FROM doc_chunks
    ORDER BY embedding <=> ${vectorLiteral}::vector
    LIMIT ${k}
  `;
  return rows.map((row) => ({
    filePath: row.file_path,
    heading: row.heading,
    content: row.content,
    similarity: Number(row.similarity),
  }));
}

async function retrieveChunksImpl(query: string, k: number): Promise<RetrievedChunk[]> {
  const embedding = await embedText(query);
  return retrieveByEmbedding(embedding, k);
}

export const retrieveChunks = Object.assign(retrieveChunksImpl, {
  __retrieveByEmbedding: retrieveByEmbedding,
});

export async function retrieveAndRerank(
  question: string,
  candidatePoolSize: number,
  topK: number,
): Promise<RetrievedChunk[]> {
  const candidates = await retrieveChunks(question, candidatePoolSize);
  return rerankChunks(question, candidates, topK);
}
