# nextjs-docs-rag

A RAG question-answering app over the Next.js App Router docs. Answers only
from retrieved passages, cites every claim, and refuses when nothing
supports an answer. Ships with an eval harness reporting retrieval
hit-rate, answer faithfulness, and refusal accuracy.

Corpus: the App Router "Getting Started" guide
(`docs/01-app/01-getting-started`, 19 files) from `vercel/next.js`,
pinned to commit `67656e1ac04c9f4d1583da2d8d76c141c65e1f42` (canary
branch tip as of 2026-11-30; this repo has no branch named `main`).
Scoped down from the full App Router docs tree (~4400 chunks) because
Gemini's free embedding tier caps out at 1000 requests/day; this subset
(~360 chunks) fits comfortably within that.

Full write-up (methodology, results) lands in Task 14.
