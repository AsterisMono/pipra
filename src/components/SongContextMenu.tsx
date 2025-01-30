import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { isNil } from 'lodash-es';
import { CornerDownRight, DiscAlbum, ExternalLink, Play, Plus, Share, Trash, UserRound } from 'lucide-react';
import Link from 'next/link';
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
} from '~pipra/components/ui/context-menu';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function SongContextMenu({ song, queueIndex }: { song: SongOutput, queueIndex?: number }) {
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);
  const appendToQueue = usePipraPlaybackState(state => state.append);
  const remove = usePipraPlaybackState(state => state.remove);
  const promote = usePipraPlaybackState(state => state.promote);
  const playNext = usePipraPlaybackState(state => state.playNext);

  return (
    <ContextMenuContent className="w-64">
      <ContextMenuItem onClick={() => replaceCurrentSong(song.id)}>
        <Play size={16} className="mr-2" />
        Play
      </ContextMenuItem>
      {isNil(queueIndex)
        ? (
            <ContextMenuItem onClick={() => appendToQueue(song.id)}>
              <Plus size={16} fill="white" className="mr-2" />
              Add to Queue
            </ContextMenuItem>
          )
        : (
            <ContextMenuItem onClick={() => remove(queueIndex)}>
              <Trash size={16} className="mr-2" />
              Remove from Queue
            </ContextMenuItem>
          )}
      <ContextMenuItem onClick={() => isNil(queueIndex) ? playNext(song.id) : promote(queueIndex)}>
        <CornerDownRight size={16} className="mr-2" />
        Play this next
      </ContextMenuItem>
      <ContextMenuSeparator />
      <Link href={`/artist/${song.artists[0].id}`}>
        <ContextMenuItem>
          <UserRound size={16} className="mr-2" />
          Go to Artist
        </ContextMenuItem>
      </Link>
      {song.album
        ? (
            <Link href={`/album/${song.album.id}`}>
              <ContextMenuItem>
                <DiscAlbum size={16} className="mr-2" />
                Go to Album
              </ContextMenuItem>
            </Link>
          )
        : (
            <ContextMenuItem disabled>
              <DiscAlbum size={16} className="mr-2" />
              Go to Album
            </ContextMenuItem>
          )}
      <ContextMenuSeparator />
      {song.sourceUrl && (
        <ContextMenuItem onClick={() => window.open(song.sourceUrl!, '_blank')}>
          <ExternalLink size={16} className="mr-2" />
          Go to Source...
        </ContextMenuItem>
      )}
      {/* TODO: Implement share */}
      <ContextMenuItem>
        <Share size={16} className="mr-2" />
        Share
      </ContextMenuItem>
    </ContextMenuContent>
  );
}
