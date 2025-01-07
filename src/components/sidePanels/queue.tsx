import type { SongId } from '~pipra/types/branded'
import { keepPreviousData, skipToken } from '@tanstack/react-query'
import { Play, Trash2, X } from 'lucide-react'
import { Avatar, AvatarFallback, SongCoverImage } from '~pipra/components/ui/avatar'
import { Button } from '~pipra/components/ui/button'
import { usePlaybackState, usePlayControls } from '~pipra/hooks/usePipraPlayer'
import { trpc } from '~pipra/lib/trpc'
import { cn } from '~pipra/lib/utils'
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState'

function QueueItem({ songId, index }: { songId: SongId, index: number }) {
  const { data } = trpc.musicRegistry.getSong.useQuery(songId ? { id: songId } : skipToken, {
    placeholderData: keepPreviousData,
  })
  const { remove, replaceCurrentSong } = usePlayControls()
  return (
    <div className="flex flex-row items-center gap-4 rounded-md px-2 py-2 hover:bg-muted group">
      <Avatar className="h-12 w-12 flex-shrink-0 relative cursor-pointer" onClick={() => replaceCurrentSong(songId)}>
        <SongCoverImage songId={data?.id} />
        <AvatarFallback>{data?.title.charAt(0)}</AvatarFallback>
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Play className="w-6 h-6 text-white" />
        </div>
      </Avatar>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="text-base truncate">{data?.title}</div>
        <div className="text-sm text-muted-foreground truncate">{data?.artists.map(artist => artist.name).join(', ')}</div>
      </div>
      <Button variant="ghost" size="icon" className="flex-shrink-0 ml-auto opacity-0 group-hover:opacity-100" onClick={() => remove(index)}>
        <Trash2 />
      </Button>
    </div>
  )
}

export function Queue({
  className,
}: {
  className?: string
}) {
  const toggleRightPanel = usePipraGlobalState(state => state.toggleRightPanel)
  const { queue, queueIndex, playState } = usePlaybackState()
  return (
    <div className={cn('px-2 py-2 flex flex-col', className)}>
      <div className="h-12 px-2 flex flex-row items-center justify-between text-lg font-semibold">
        Queue
        <Button variant="ghost" size="icon" onClick={toggleRightPanel}>
          <X />
        </Button>
      </div>
      {playState !== 'stopped' && (
        <>
          <div className="mt-6 mb-2 font-semibold px-2">
            Now Playing
          </div>
          <QueueItem songId={queue[queueIndex]} index={queueIndex} />
        </>
      )}
      <div className="mt-4 mb-2 font-semibold px-2">
        Next Up
      </div>
      <div className="flex flex-col">
        {queue.map((songId, index) => (
          // FIXME: duplicate key
          <QueueItem key={songId} songId={songId} index={index} />
        )).slice(queueIndex + 1)}
      </div>
    </div>
  )
}
