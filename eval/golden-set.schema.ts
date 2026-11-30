import { z } from 'zod';

export const GoldenItemSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string(),
    type: z.literal('answerable'),
    question: z.string(),
    expectedCitation: z.string(),
    referenceAnswer: z.string(),
  }),
  z.object({
    id: z.string(),
    type: z.literal('should_refuse'),
    question: z.string(),
  }),
]);
