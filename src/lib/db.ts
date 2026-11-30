import postgres from 'postgres';
import { loadEnv } from './env';
import type { EmbeddedChunk } from './types';

export type Sql = ReturnType<typeof postgres>;

let db: Sql | null = null;

export function getDb(): Sql {
  if (!db) {
    db = postgres(loadEnv().databaseUrl);
  }
  return db;
}

export async function truncateChunks(db: Sql): Promise<void> {
  await db`TRUNCATE doc_chunks`;
}

export async function insertChunks(db: Sql, chunks: EmbeddedChunk[]): Promise<void> {
  if (chunks.length === 0) return;
  await db.begin(async (tx) => {
    for (const chunk of chunks) {
      const vectorLiteral = `[${chunk.embedding.join(',')}]`;
      await tx`
        INSERT INTO doc_chunks (file_path, heading, content, embedding)
        VALUES (${chunk.filePath}, ${chunk.heading}, ${chunk.content}, ${vectorLiteral}::vector)
      `;
    }
  });
}
