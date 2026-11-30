import { describe, it, expect, vi } from 'vitest';
import { runIngest } from './ingest';
import * as mdx from './mdx-parser';
import * as embeddings from './embeddings';
import * as db from './db';

describe('runIngest', () => {
  it('truncates then inserts embedded chunks for every fetched file, and returns the chunk count', async () => {
    vi.spyOn(mdx, 'fetchDocsAtCommit').mockResolvedValue([
      { filePath: 'docs/a.mdx', rawMdx: '## H\nbody' },
    ]);
    vi.spyOn(mdx, 'parseMdxIntoChunks').mockReturnValue([
      { filePath: 'docs/a.mdx', heading: 'H', content: 'body' },
    ]);
    vi.spyOn(embeddings, 'embedText').mockResolvedValue(new Array(1536).fill(0.1));
    const truncateSpy = vi.spyOn(db, 'truncateChunks').mockResolvedValue();
    const insertSpy = vi.spyOn(db, 'insertChunks').mockResolvedValue();
    vi.spyOn(db, 'getDb').mockReturnValue({} as any);

    const result = await runIngest('fake-sha');

    const truncateOrder = truncateSpy.mock.invocationCallOrder[0];
    const insertOrder = insertSpy.mock.invocationCallOrder[0];
    expect(truncateOrder).toBeLessThan(insertOrder);
    expect(insertSpy).toHaveBeenCalledWith(expect.anything(), [
      expect.objectContaining({ filePath: 'docs/a.mdx', heading: 'H', content: 'body' }),
    ]);
    expect(result).toEqual({ chunkCount: 1 });
  });

  it('embeds chunks in batches with a delay between batches, rather than all at once', async () => {
    vi.useFakeTimers();
    const chunkCount = 9; // one more than the batch size of 8
    vi.spyOn(mdx, 'fetchDocsAtCommit').mockResolvedValue([
      { filePath: 'docs/a.mdx', rawMdx: '## H\nbody' },
    ]);
    vi.spyOn(mdx, 'parseMdxIntoChunks').mockReturnValue(
      Array.from({ length: chunkCount }, (_, i) => ({
        filePath: 'docs/a.mdx',
        heading: 'H',
        content: `body ${i}`,
      })),
    );
    const embedSpy = vi
      .spyOn(embeddings, 'embedText')
      .mockResolvedValue(new Array(1536).fill(0.1));
    vi.spyOn(db, 'truncateChunks').mockResolvedValue();
    vi.spyOn(db, 'insertChunks').mockResolvedValue();
    vi.spyOn(db, 'getDb').mockReturnValue({} as any);

    const resultPromise = runIngest('fake-sha');

    await vi.waitFor(() => expect(embedSpy).toHaveBeenCalledTimes(8));
    await vi.advanceTimersByTimeAsync(6000);
    await vi.waitFor(() => expect(embedSpy).toHaveBeenCalledTimes(9));

    const result = await resultPromise;
    expect(result).toEqual({ chunkCount: 9 });
    vi.useRealTimers();
  });

  it('skips a file that yields zero chunks without failing the whole run', async () => {
    vi.spyOn(mdx, 'fetchDocsAtCommit').mockResolvedValue([
      { filePath: 'docs/empty.mdx', rawMdx: 'no headings here' },
    ]);
    vi.spyOn(mdx, 'parseMdxIntoChunks').mockReturnValue([]);
    vi.spyOn(db, 'truncateChunks').mockResolvedValue();
    vi.spyOn(db, 'insertChunks').mockResolvedValue();
    vi.spyOn(db, 'getDb').mockReturnValue({} as any);

    const result = await runIngest('fake-sha');
    expect(result).toEqual({ chunkCount: 0 });
  });
});
