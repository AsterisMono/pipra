import type { PlaylistId } from '~pipra/types/branded';
import { createContext } from 'react';

/**
 * Contexts
 */
export const QueueIndexContext = createContext<number | undefined>(undefined);
export const PlaylistContext = createContext<PlaylistId | undefined>(undefined);
