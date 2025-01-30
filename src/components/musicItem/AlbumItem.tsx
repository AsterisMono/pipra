import type { AlbumOutput } from '~pipra/server/lib/musicRegistry/album/album.schema';
import Link from 'next/link';
import { MusicItem } from '~pipra/components/musicItem';
import { trpc } from '~pipra/lib/trpc';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function AlbumItem({ album }: { album: AlbumOutput }) {
  const utils = trpc.useUtils();
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);

  return (
    <Link href={`/album/${album.id}`}>
      <MusicItem
        className="p-2 hover:bg-muted rounded-sm cursor-pointer group/container"
        title={album.title}
        subTitle="Album"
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
