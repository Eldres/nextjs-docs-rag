import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
  return {
    resolve: {
      tsconfigPaths: true,
    },
    test: {
      environment: 'node',
      // db.test.ts and retrieval.test.ts both truncate/insert into the same
      // live doc_chunks table; running test files in parallel races on it.
      fileParallelism: false,
    },
  };
});
