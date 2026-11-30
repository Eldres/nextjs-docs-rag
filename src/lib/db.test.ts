import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import { getDb, truncateChunks, insertChunks } from './db';

describe('db chunk storage', () => {
  const db = getDb();
  beforeEach(async () => { await truncateChunks(db); });
  afterAll(async () => { await db.end(); });

  it('inserts chunks and they are retrievable by raw count', async () => {
    await insertChunks(db, [
      { filePath: 'docs/a.mdx', heading: 'Intro', content: 'hello', embedding: new Array(1536).fill(0.01) },
    ]);
    const rows = await db`SELECT count(*) FROM doc_chunks`;
    expect(Number(rows[0].count)).toBe(1);
  });

  it('truncateChunks empties the table', async () => {
    await insertChunks(db, [
      { filePath: 'docs/a.mdx', heading: 'Intro', content: 'hello', embedding: new Array(1536).fill(0.01) },
    ]);
    await truncateChunks(db);
    const rows = await db`SELECT count(*) FROM doc_chunks`;
    expect(Number(rows[0].count)).toBe(0);
  });
});
