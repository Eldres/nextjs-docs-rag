import { z } from 'zod';

const EnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  ANTHROPIC_API_KEY: z.string().min(1),
  GEMINI_API_KEY: z.string().min(1),
});

export type Env = {
  databaseUrl: string;
  anthropicApiKey: string;
  geminiApiKey: string;
};

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const result = EnvSchema.safeParse(source);
  if (!result.success) {
    const missing = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Missing or invalid environment variable(s): ${missing}`);
  }
  return {
    databaseUrl: result.data.DATABASE_URL,
    anthropicApiKey: result.data.ANTHROPIC_API_KEY,
    geminiApiKey: result.data.GEMINI_API_KEY,
  };
}
