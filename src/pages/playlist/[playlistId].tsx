import type { PlaylistId } from '~pipra/types/branded';
import { useRouter } from 'next/router';
import { SongList } from '~pipra/components/mainPanel/songList';

export default function PlaylistPage() {
  const router = useRouter();
  const playlistId = router.query.playlistId as PlaylistId | undefined;

  return playlistId && (
    <SongList query={{ type: 'playlist', playlistId }} />
  );
}
