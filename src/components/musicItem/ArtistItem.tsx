import type { ArtistOutput } from '~pipra/server/lib/musicRegistry/artist/artist.schema';
import Link from 'next/link';
import { MusicItem } from '~pipra/components/musicItem';
import { useFetchAllSongs } from '~pipra/hooks/queryWrapper/useFetchAllSongs';
import { useIsDragging } from '~pipra/hooks/useIsDragging';
import { cn } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function ArtistItem({ artist }: { artist: ArtistOutput }) {
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const isDragging = useIsDragging();
  const fetchAllSongs = useFetchAllSongs({ type: 'artist', artistId: artist.id });

  return (
    <Link href={`/artist/${artist.id}`}>
      <MusicItem
        className={cn('p-2 hover:bg-muted rounded-sm cursor-pointer group/container', isDragging && 'opacity-50')}
        title={artist.name}
        subTitle="Artist"
        avatarSrc={artist.avatarSrc}
        onAvatarClicked={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const songs = await fetchAllSongs();
          replaceQueue(songs.map(it => it.id));
        }}
      />
    </Link>
  );
}
