import { describe, it, expect } from 'vitest';
import { loadEnv } from './env';

describe('loadEnv', () => {
  it('throws when DATABASE_URL is missing', () => {
    expect(() => loadEnv({})).toThrow(/DATABASE_URL/);
  });

  it('returns a populated Env when all vars are present', () => {
    const env = loadEnv({
      DATABASE_URL: 'postgres://test',
      ANTHROPIC_API_KEY: 'key-a',
      GEMINI_API_KEY: 'key-g',
    });
    expect(env).toEqual({
      databaseUrl: 'postgres://test',
      anthropicApiKey: 'key-a',
      geminiApiKey: 'key-g',
    });
  });
});
