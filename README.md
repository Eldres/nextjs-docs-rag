# nextjs-docs-rag

A RAG question-answering app over the Next.js App Router docs. Answers only
from retrieved passages, cites every claim, and refuses when nothing
supports an answer. Ships with an eval harness reporting retrieval
hit-rate, answer faithfulness, and refusal accuracy.

Corpus: App Router docs (`docs/01-app`) from `vercel/next.js`, pinned to
commit `67656e1ac04c9f4d1583da2d8d76c141c65e1f42` (canary branch tip as
of 2026-11-30; this repo has no branch named `main`).

Full write-up (methodology, results) lands in Task 14.
