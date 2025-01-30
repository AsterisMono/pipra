import { router } from '~pipra/server/lib/trpc';
import { getArtistProcedure, getInfiniteArtistsProcedure } from '~pipra/server/routers/musicRegistry/procedures/artist.procedures';
import { addSongsToPlaylistProcedure, createPlaylistProcedure, deletePlaylistProcedure, getInfinitePlaylistsProcedure, getPlaylistProcedure } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import { getSongProcedure, queryInfiniteSongsProcedure } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { purgeCacheProcedure, syncRegistryProcedure } from '~pipra/server/routers/musicRegistry/procedures/util.procedures';

export const musicRegistryRouter = router({
  // Songs
  queryInfiniteSongs: queryInfiniteSongsProcedure,
  getSong: getSongProcedure,
  // Playlists
  getInfinitePlaylists: getInfinitePlaylistsProcedure,
  getPlaylist: getPlaylistProcedure,
  createPlaylist: createPlaylistProcedure,
  deletePlaylist: deletePlaylistProcedure,
  addSongsToPlaylist: addSongsToPlaylistProcedure,
  // Artist & Album
  getInfiniteArtists: getInfiniteArtistsProcedure,
  getArtist: getArtistProcedure,
  // Utils
  syncRegistry: syncRegistryProcedure,
  purgeCache: purgeCacheProcedure,
});
