import type { SongListHeaderProps } from '~pipra/components/mainPanel/songList/header';
import { formatMmSs } from '~pipra/lib/utils';

type SongListCaptionFooterProps = Pick<SongListHeaderProps, 'title' | 'totalCount' | 'totalLength'>;

export function SongListFooter({ title, totalCount, totalLength }: SongListCaptionFooterProps) {
  return (
    <div className="tracking-wider mt-4 mb-8 text-sm text-muted-foreground flex justify-center">
      {title}
      {' • '}
      {totalCount}
      {' items • '}
      {formatMmSs(totalLength)}
    </div>
  );
}
