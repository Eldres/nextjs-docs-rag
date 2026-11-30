# nextjs-docs-rag

A RAG question-answering app over the Next.js App Router docs. It answers
only from retrieved passages, cites every claim, and explicitly refuses
when nothing in the corpus supports an answer. Ships with a repeatable
eval harness that produces three independent before/after numbers rather
than one blended score.

**Live URL:** https://nextjs-docs-rag.vercel.app (homepage and input
validation confirmed live; real question-answering is blocked on the
Gemini quota until ingestion runs, see Results below).

## How it's grounded

Every answer comes from `generateAnswer` (`src/lib/generate.ts`), which:

1. Takes only the chunks retrieved for the question, each labeled with
   its citation key (`${filePath}#${heading}`).
2. Is instructed to answer only from those passages and cite every claim.
3. Sets `insufficientContext: true` with an empty answer whenever the
   passages don't support a confident answer, instead of guessing.
4. Short-circuits to `insufficientContext: true` without ever calling the
   generation model when retrieval returns zero chunks.

## Corpus

The App Router "Getting Started" guide
(`docs/01-app/01-getting-started`, 19 files, ~360 chunks) from
`vercel/next.js`, pinned to commit
`67656e1ac04c9f4d1583da2d8d76c141c65e1f42` (the `canary` branch tip as of
2026-11-30; this repo has no branch named `main`).

Embeddings use Google's `gemini-embedding-001` (requested at 1536
dimensions), not OpenAI, per a late scope decision. This is scoped down
from the full App Router docs tree (~4400 chunks) because Gemini's free
tier caps embedding calls at 1000 requests/day; this subset fits
comfortably within that limit with headroom for eval runs. It is a
complete, coherent guide section (installation through deploying and
upgrading), not an arbitrary truncation.

## Architecture

- **Ingestion** (`src/lib/ingest.ts`): fetches the pinned corpus, chunks
  each file on H2 headings (splitting oversized sections into overlapping
  ~800-character windows), embeds every chunk, and does a full
  truncate-then-insert into Postgres/pgvector so re-ingestion never
  leaves duplicate or stale rows.
- **Retrieval** (`src/lib/retrieval.ts`): cosine-similarity search over
  `pgvector`, with an optional reranking pass (`src/lib/rerank.ts`) that
  asks the generation model to score a larger candidate pool before
  keeping the top K.
- **Generation** (`src/lib/generate.ts`): schema-constrained structured
  output (citations array, `insufficientContext` flag) via
  `claude-sonnet-5-5`.
- **Faithfulness judge** (`src/lib/judge.ts`): a second, independent
  model (`claude-opus-5-5`) grades each answer against its cited passages
  as `grounded`, `partial`, or `hallucinated`, so the generator is never
  grading its own work.

## Eval methodology

`eval/run-eval.ts` runs a golden set of ~50 questions (~40 `answerable`,
~10 `should_refuse`) through the live pipeline and reports three
independent numbers, never one blended score:

- **Retrieval hit-rate**: fraction of `answerable` items whose expected
  citation appears in the retrieved set.
- **Faithfulness rate**: fraction of judged answers the independent judge
  labels `grounded`, excluding judge scoring errors from the denominator
  rather than silently mis-scoring them.
- **Refusal accuracy**: fraction of `should_refuse` items the app
  actually refused.

The golden set is LLM-generated from real ingested chunks
(`eval/generate-golden-set.ts`), then spot-checked and corrected by a
human before being treated as ground truth
(`eval/golden-set.json`, not generated code).

### Results

| Run | Retrieval hit-rate | Faithfulness rate | Refusal accuracy |
| --- | --- | --- | --- |
| baseline | pending | pending | pending |
| reranked | pending | pending | pending |

Pending: Gemini's free-tier daily embedding quota was exhausted during
this build (ingesting ~360 chunks plus eval-run queries exceeds the
1000-request/day cap once a few attempts are retried). The real
ingestion and eval runs resume once the quota resets.

## Development

```bash
cp .env.example .env.local   # fill in DATABASE_URL, ANTHROPIC_API_KEY, GEMINI_API_KEY
psql $DATABASE_URL -f migrations/001_create_doc_chunks.sql
npx tsx --env-file=.env.local scripts/ingest.ts
npm run dev
```

Run the test suite with `npx vitest run`.
