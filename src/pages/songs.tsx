import type { SongOutput } from '~pipra/server/routers/musicRegistry/musicRegistry.procedures';
import { Song } from '~pipra/components/Song';
import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '~pipra/components/ui/table';
import { trpc } from '~pipra/lib/trpc';
import { formatMmSs } from '~pipra/lib/utils';

function SongTableItem({ song, index }: { song: SongOutput, index: number }) {
  return (
    <TableRow>
      <TableCell className="font-medium text-muted-foreground text-center">{index + 1}</TableCell>
      <TableCell>
        <Song song={song} />
      </TableCell>
      <TableCell className="text-muted-foreground">{song.album?.title}</TableCell>
      <TableCell className="text-right text-muted-foreground">{formatMmSs(song.length)}</TableCell>
    </TableRow>
  );
}

export default function SongsPage() {
  const { data } = trpc.musicRegistry.querySongs.useQuery({});
  return (
    <div>
      {/* Header */}
      <div className="flex flex-row gap-4 px-6 pt-6 pb-4">
        <Avatar className="h-48 w-48 rounded-md">
          <AvatarImage src="http://localhost:3000/api/song/34e49652-fac2-41c9-8bf0-2433e4e43415/coverImage" />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <div className="flex flex-col justify-end gap-1">
          <div className="text-6xl font-bold">All Songs</div>
          <div className="text-sm text-muted-foreground mb-4">31 Items • 1 hr 32 min</div>
        </div>
      </div>

      <div className="px-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[48px] text-center">#</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Album</TableHead>
              <TableHead className="text-right">Length</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.items.map((song, index) => (
              <SongTableItem key={song.id} song={song} index={index} />
            ))}
          </TableBody>
          <TableCaption>Pipra • Made with ♥ </TableCaption>
        </Table>
      </div>

    </div>
  );
}
