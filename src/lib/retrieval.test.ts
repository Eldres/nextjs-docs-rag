import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest';
import { getDb, truncateChunks, insertChunks } from './db';
import { retrieveChunks } from './retrieval';
import * as embeddings from './embeddings';

describe('retrieveChunks', () => {
  const db = getDb();
  beforeEach(async () => { await truncateChunks(db); });
  afterAll(async () => { await db.end(); });

  it('returns the k nearest chunks ordered by similarity descending', async () => {
    const near = new Array(1536).fill(0); near[0] = 1;
    const far = new Array(1536).fill(0); far[1] = 1;
    await insertChunks(db, [
      { filePath: 'docs/near.mdx', heading: 'Near', content: 'near content', embedding: near },
      { filePath: 'docs/far.mdx', heading: 'Far', content: 'far content', embedding: far },
    ]);
    const results = await retrieveChunks.__retrieveByEmbedding(near, 1);
    expect(results).toHaveLength(1);
    expect(results[0].heading).toBe('Near');
  });

  it('returns an empty array when the table is empty', async () => {
    vi.spyOn(embeddings, 'embedText').mockResolvedValue(new Array(1536).fill(0.01));
    const results = await retrieveChunks('anything', 5);
    expect(results).toEqual([]);
  });
});
