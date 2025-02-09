import type { AlbumOutput } from '~pipra/server/lib/musicRegistry/album/album.schema';
import Link from 'next/link';
import { MusicItem } from '~pipra/components/musicItem';
import { useIsDragging } from '~pipra/hooks/useIsDragging';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function AlbumItem({ album }: { album: AlbumOutput }) {
  const utils = trpc.useUtils();
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const isDragging = useIsDragging();
  return (
    <Link href={`/album/${album.id}`}>
      <MusicItem
        className={cn('p-2 hover:bg-muted rounded-sm cursor-pointer group/container', isDragging && 'opacity-50')}
        title={album.title}
        subTitle={`Album • ${album.albumArtists}`}
        avatarSrc={album.coverImageSrc}
        onAvatarClicked={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const result = await utils.client.musicRegistry.queryInfiniteSongs.query({
            query: { type: 'album', albumId: album.id },
            limit: 1000,
          });
          replaceQueue(result.items.map(it => it.id));
        }}
      />
    </Link>
  );
}
