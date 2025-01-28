import type { SongOutput } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { MusicItem } from '~pipra/components/musicItem';
import { apiSongCoverImage } from '~pipra/constants';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function SongItem({ song, className, ref, ...props }: { song: SongOutput, className?: string, ref?: React.Ref<HTMLDivElement> }) {
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);

  return (
    <MusicItem
      className={className}
      ref={ref}
      title={song.title}
      subTitle={song.artists.map(artist => artist.name).join(', ')}
      avatarSrc={apiSongCoverImage(song.id)}
      onAvatarClicked={() => replaceCurrentSong(song.id)}
      {...props}
    />
  );
}
