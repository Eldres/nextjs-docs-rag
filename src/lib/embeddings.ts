import { createGoogle } from '@ai-sdk/google';
import { embed } from 'ai';
import { loadEnv } from './env';

const google = createGoogle({ apiKey: loadEnv().geminiApiKey });
const embeddingModel = google.embedding('gemini-embedding-001');

export async function embedText(text: string): Promise<number[]> {
  const { embedding } = await embed({
    model: embeddingModel,
    value: text,
    providerOptions: {
      google: { outputDimensionality: 1536 },
    },
  });
  return embedding;
}
