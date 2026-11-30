import { describe, it, expect } from 'vitest';
import { GoldenItemSchema } from './golden-set.schema';

describe('GoldenItemSchema', () => {
  it('accepts a valid answerable item', () => {
    expect(() => GoldenItemSchema.parse({
      id: '1', type: 'answerable', question: 'What is the App Router?',
      expectedCitation: 'docs/a.mdx#App Router', referenceAnswer: 'A routing paradigm.',
    })).not.toThrow();
  });

  it('accepts a valid should_refuse item without expectedCitation', () => {
    expect(() => GoldenItemSchema.parse({
      id: '2', type: 'should_refuse', question: 'How do I configure the Pages Router?',
    })).not.toThrow();
  });

  it('rejects an answerable item missing expectedCitation', () => {
    expect(() => GoldenItemSchema.parse({ id: '3', type: 'answerable', question: 'x' })).toThrow();
  });
});
