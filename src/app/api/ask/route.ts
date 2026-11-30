import { NextResponse } from 'next/server';
import { z } from 'zod';
import { retrieveChunks } from '@/lib/retrieval';
import { generateAnswer } from '@/lib/generate';

const RequestSchema = z.object({
  question: z.string().trim().min(1).max(2000),
});

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = RequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const chunks = await retrieveChunks(parsed.data.question, 5);
  const result = await generateAnswer(parsed.data.question, chunks);

  return NextResponse.json(result);
}
