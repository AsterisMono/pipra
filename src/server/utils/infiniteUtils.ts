import { z } from 'zod';
import { isUuid, type Uuid } from '~pipra/types/branded';

export function getInfiniteQueryInputSchema<T extends Uuid>() {
  return z.object({
    queryString: z.string().optional(),
    limit: z.number().min(1).max(1000).default(10),
    cursor: z.custom<T>(isUuid).optional(),
  });
}

export function getInfiniteQueryOutputSchema<T extends z.ZodTypeAny, U>(outputItemSchema: T) {
  return z.object({
    items: z.array(outputItemSchema),
    totalCount: z.number(),
    nextCursor: z.custom<U>(isUuid).optional(),
  });
}
