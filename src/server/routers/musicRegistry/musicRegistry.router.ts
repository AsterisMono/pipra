import { syncRegistry } from '~pipra/server/lib/musicRegistry';
import { protectedProcedure, router } from '~pipra/server/lib/trpc';
import { addSongsToPlaylistProcedure, createPlaylistProcedure, deletePlaylistProcedure, getManyPlaylists, getPlaylistProcedure } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import { getSong, querySongs } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { purgeCache } from '~pipra/server/routers/musicRegistry/procedures/util.procedures';

export const musicRegistryRouter = router({
  syncRegistry: protectedProcedure.mutation(opts => syncRegistry(opts.ctx.clientId)),
  getSong,
  querySongs,
  getPlaylist: getPlaylistProcedure,
  getManyPlaylists,
  createPlaylist: createPlaylistProcedure,
  deletePlaylist: deletePlaylistProcedure,
  addSongsToPlaylist: addSongsToPlaylistProcedure,
  purgeCache,
});
