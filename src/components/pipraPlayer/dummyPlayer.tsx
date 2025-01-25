import { isNil } from 'lodash-es';
import { useEffect } from 'react';
import { useNowPlayingSong } from '~pipra/hooks/pipraPlayerHooks';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { withDontPersistToRemote } from '~pipra/lib/zustandStores/playbackState/persistEngine';

export function DummyPlayer() {
  const reportElapsed = usePipraPlaybackState(state => state.reportElapsed);
  const resetEphemeralState = usePipraPlaybackState(state => state.resetEphemeralState);
  const playState = usePipraPlaybackState(state => state.playState);
  const nowPlaying = useNowPlayingSong();

  useEffect(() => {
    resetEphemeralState();
  }, [resetEphemeralState]);

  useEffect(() => {
    if (playState === 'playing' && !isNil(nowPlaying)) {
      const timer = setInterval(() => {
        const { elapsed } = usePipraPlaybackState.getState();
        const nextElapsed = elapsed + 1;
        if (nextElapsed > nowPlaying.length) {
          return;
        };
        withDontPersistToRemote(() => {
          reportElapsed(nextElapsed);
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [nowPlaying, playState, reportElapsed]);

  return <></>;
}
