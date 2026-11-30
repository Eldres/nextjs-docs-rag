import { runIngest } from '../src/lib/ingest';

const PINNED_COMMIT_SHA = '67656e1ac04c9f4d1583da2d8d76c141c65e1f42';

async function main() {
  const { chunkCount } = await runIngest(PINNED_COMMIT_SHA);
  console.log(`Ingested ${chunkCount} chunks.`);
}

main();
