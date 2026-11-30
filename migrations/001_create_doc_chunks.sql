CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE doc_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_path TEXT NOT NULL,
  heading TEXT NOT NULL,
  content TEXT NOT NULL,
  embedding VECTOR(1536) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX doc_chunks_embedding_idx ON doc_chunks
  USING hnsw (embedding vector_cosine_ops);
