import type { QueryInfiniteSongsArg } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { ListPlus, Play } from 'lucide-react';
import { useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar';
import { Button } from '~pipra/components/ui/button';
import { trpc } from '~pipra/lib/trpc';
import { formatMmSs } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export interface SongListHeaderProps {
  query: QueryInfiniteSongsArg
  typeString: string | undefined
  title: string
  coverImageSrc: string | undefined
  totalCount: number
  totalLength: number
  author?: {
    name: string
    avatarSrc: string | undefined
  }
}

export function SongListHeader({ query, typeString, title, coverImageSrc, totalCount, totalLength, author }: SongListHeaderProps) {
  const utils = trpc.useUtils();
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const appendMany = usePipraPlaybackState(state => state.appendMany);

  const playAction = useCallback(async (action: 'playAll' | 'addToQueue') => {
    const ids = await utils.musicRegistry.queryInfiniteSongs.fetch({
      query,
      limit: 1000,
    });
    if (action === 'playAll') {
      replaceQueue(ids.items.map(song => song.id));
    }
    else {
      appendMany(ids.items.map(song => song.id));
    }
  }, [appendMany, query, replaceQueue, utils.musicRegistry.queryInfiniteSongs]);

  return (
    <div className="flex flex-row gap-4 pt-6 pb-4">
      <Avatar
        className="h-48 w-48 rounded-sm"
      >
        <AvatarImage src={coverImageSrc} />
        <AvatarFallback className="rounded-none">{title.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col justify-end gap-2 mb-2">
        <div className="text-sm tracking-wider text-muted-foreground">{typeString}</div>
        <div className="text-6xl font-bold">{title}</div>
        <div className="flex flex-row gap-2 items-center mt-1">
          <Button variant="default" className="rounded-full w-10 h-10" onClick={() => playAction('playAll')}>
            <Play fill="black" />
          </Button>
          <Button variant="link" className="w-10 h-10 rounded-full" onClick={() => playAction('addToQueue')}>
            <ListPlus />
          </Button>
          {
            author
            && (
              <>
                <Avatar className="h-6 w-6 rounded-full">
                  <AvatarImage src={author.avatarSrc} />
                  <AvatarFallback className="text-xs">{author.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground tracking-wide">
                  <span className="font-semibold text-foreground">
                    {author.name}
                  </span>
                  {` • `}
                </span>
              </>
            )
          }
          <span className="text-sm text-muted-foreground tracking-wide">
            {totalCount}
            {' items • '}
            {formatMmSs(totalLength)}
          </span>
        </div>
      </div>
    </div>
  );
}
