import { syncRegistry } from '~pipra/server/lib/musicRegistry';
import { protectedProcedure, router } from '~pipra/server/lib/trpc';
import { addSongsToPlaylist, createPlaylist, deletePlaylist, getManyPlaylists, getPlaylist } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import { getSong, querySongs } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { purgeCache } from '~pipra/server/routers/musicRegistry/procedures/util.procedures';

export const musicRegistryRouter = router({
  syncRegistry: protectedProcedure.mutation(opts => syncRegistry(opts.ctx.clientId)),
  getSong,
  querySongs,
  getPlaylist,
  getManyPlaylists,
  createPlaylist,
  deletePlaylist,
  addSongsToPlaylist,
  purgeCache,
});
