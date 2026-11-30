import { describe, it, expect } from 'vitest';
import { parseMdxIntoChunks } from './mdx-parser';

describe('parseMdxIntoChunks', () => {
  it('splits content into one chunk per H2 heading', () => {
    const mdx = '# Title\n\n## First Section\nSome text here.\n\n## Second Section\nMore text.';
    const chunks = parseMdxIntoChunks('docs/a.mdx', mdx);
    expect(chunks.map(c => c.heading)).toEqual(['First Section', 'Second Section']);
    expect(chunks[0].filePath).toBe('docs/a.mdx');
    expect(chunks[0].content).toContain('Some text here.');
  });

  it('splits an oversized section (more than 800 characters) into multiple overlapping chunks sharing the same heading', () => {
    const longBody = 'word '.repeat(300); // > 800 chars
    const mdx = `## Big Section\n${longBody}`;
    const chunks = parseMdxIntoChunks('docs/b.mdx', mdx);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every(c => c.heading === 'Big Section')).toBe(true);
  });

  it('skips a file with no H2 headings and returns an empty array rather than throwing', () => {
    expect(parseMdxIntoChunks('docs/empty.mdx', 'just some prose, no headings')).toEqual([]);
  });

  it('never returns a chunk with empty content', () => {
    const mdx = '## Heading With Nothing After It\n\n## Next Heading\nreal content';
    const chunks = parseMdxIntoChunks('docs/c.mdx', mdx);
    expect(chunks.every(c => c.content.trim().length > 0)).toBe(true);
  });
});
