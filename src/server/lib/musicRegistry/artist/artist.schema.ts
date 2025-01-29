import type { Artist } from '@prisma/client';
import { z } from 'zod';
import { type ArtistId, isUuid } from '~pipra/types/branded';

export const ArtistOutputSchema = z.object({
  id: z.custom<ArtistId>(isUuid),
  name: z.string(),
});

export type ArtistOutput = z.infer<typeof ArtistOutputSchema>;

export function convertArtistForOutput(
  artist: Artist,
): ArtistOutput {
  return {
    id: artist.id as ArtistId,
    name: artist.name,
  };
};
