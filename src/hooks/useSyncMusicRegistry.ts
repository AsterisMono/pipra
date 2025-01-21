import { skipToken } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { trpc } from '~pipra/lib/trpc';

export function useSyncMusicRegistry() {
  // TODO: Extract this to a hook
  const sonnerRef = useRef<ReturnType<typeof toast.loading>>(null);
  const { mutate, isPending: isSyncing } = trpc.musicRegistry.syncRegistry.useMutation({
    onSuccess: () => {
      toast.success('Sync completed', {
        id: sonnerRef.current ?? undefined,
      });
    },
  });

  trpc.pipraNetwork.onSyncProgressEvent.useSubscription(isSyncing ? void 0 : skipToken, {
    onData: (data) => {
      if (!sonnerRef.current)
        return;
      toast.loading(`Syncing... (${data.current} / ${data.total})`, {
        id: sonnerRef.current,
      });
    },
  });

  const sync = useCallback(() => {
    sonnerRef.current = toast.loading('Syncing...');
    mutate();
  }, [mutate]);

  return { sync, isSyncing };
}
