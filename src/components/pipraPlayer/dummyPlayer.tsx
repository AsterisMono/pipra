import { useEffect } from 'react';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { withDontPersistToRemote } from '~pipra/lib/zustandStores/playbackState/persistEngine';

export function DummyPlayer() {
  const reportElapsed = usePipraPlaybackState(state => state.reportElapsed);
  const resetEphemeralState = usePipraPlaybackState(state => state.resetEphemeralState);
  const playState = usePipraPlaybackState(state => state.playState);

  useEffect(() => {
    resetEphemeralState();
  }, [resetEphemeralState]);

  useEffect(() => {
    if (playState === 'playing') {
      const timer = setInterval(() => {
        const { elapsed, duration } = usePipraPlaybackState.getState();
        const nextElapsed = elapsed + 1;
        if (nextElapsed > duration) {
          return;
        };
        withDontPersistToRemote(() => {
          reportElapsed(nextElapsed);
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [playState, reportElapsed]);

  return <></>;
}
