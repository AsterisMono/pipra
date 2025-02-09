import { router } from '~pipra/server/lib/trpc';
import { getAlbumProcedure, getInfiniteAlbumsProcedure } from '~pipra/server/routers/musicRegistry/procedures/album.procedures';
import { getArtistProcedure, getInfiniteArtistsProcedure } from '~pipra/server/routers/musicRegistry/procedures/artist.procedures';
import { addSongsToPlaylistProcedure, createPlaylistProcedure, deletePlaylistProcedure, getInfinitePlaylistsProcedure, getPlaylistProcedure, insertSongsToPlaylistProcedure, isSongInPlaylistProcedure, removeSongsFromPlaylistProcedure, reorderPlaylistSongsProcedure } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import { getManySongsProcedure, getSongProcedure, queryInfiniteSongsProcedure } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { purgeCacheProcedure, syncRegistryProcedure } from '~pipra/server/routers/musicRegistry/procedures/util.procedures';

export const musicRegistryRouter = router({
  // Songs
  queryInfiniteSongs: queryInfiniteSongsProcedure,
  getSong: getSongProcedure,
  getManySongs: getManySongsProcedure,
  // Playlists
  getInfinitePlaylists: getInfinitePlaylistsProcedure,
  getPlaylist: getPlaylistProcedure,
  createPlaylist: createPlaylistProcedure,
  deletePlaylist: deletePlaylistProcedure,
  addSongsToPlaylist: addSongsToPlaylistProcedure,
  removeSongsFromPlaylist: removeSongsFromPlaylistProcedure,
  insertSongsToPlaylist: insertSongsToPlaylistProcedure,
  isSongInPlaylist: isSongInPlaylistProcedure,
  reorderPlaylistSongs: reorderPlaylistSongsProcedure,
  // Artist & Album
  getInfiniteArtists: getInfiniteArtistsProcedure,
  getArtist: getArtistProcedure,
  getInfiniteAlbums: getInfiniteAlbumsProcedure,
  getAlbum: getAlbumProcedure,
  // Utils
  syncRegistry: syncRegistryProcedure,
  purgeCache: purgeCacheProcedure,
});
