import { SongList } from '~pipra/components/mainPanel/songList';

export default function AllSongsPage() {
  return <SongList query={{ type: 'all' }} />;
}
