export type Chunk = {
  filePath: string;
  heading: string;
  content: string;
};

export type EmbeddedChunk = Chunk & {
  embedding: number[];
};
