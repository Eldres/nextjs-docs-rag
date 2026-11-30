export type Chunk = {
  filePath: string;
  heading: string;
  content: string;
};

export type EmbeddedChunk = Chunk & {
  embedding: number[];
};

export type RetrievedChunk = Chunk & {
  similarity: number;
};

export type AnswerResult = {
  answer: string;
  citations: string[];
  insufficientContext: boolean;
};

export type JudgeResult =
  | { ok: true; label: 'grounded' | 'partial' | 'hallucinated' }
  | { ok: false; error: string };

export type GoldenItem = {
  id: string;
  type: 'answerable' | 'should_refuse';
  question: string;
  expectedCitation?: string;
  referenceAnswer?: string;
};

export type EvalRunResult = {
  runLabel: string;
  timestamp: string;
  retrievalHitRate: number;
  faithfulness: {
    grounded: number;
    partial: number;
    hallucinated: number;
    errorCount: number;
    rate: number;
  };
  refusalAccuracy: number;
  perItem: unknown[];
};
