import type { DraggableData, DroppableData } from '~pipra/lib/dnd/draggableData.types';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useSensor, useSensors } from '@dnd-kit/core';
import { isNil } from 'lodash-es';
import { type ReactNode, useState } from 'react';
import { useAddSongsToPlaylist } from '~pipra/hooks/mutationWrapper/useAddSongsToPlaylist';
import { useInsertSongsToPlaylist } from '~pipra/hooks/mutationWrapper/useInsertSongsToPlaylist';
import { useReorderPlaylistSongs } from '~pipra/hooks/mutationWrapper/useReorderPlaylistSongs';
import { getTargetIndex, getUpperLowerPosition } from '~pipra/hooks/useUpperLowerPosition';
import { snapTopLeftToCursor } from '~pipra/lib/dnd/snapTopLeftToCursor.dndModifier';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

interface SongDndContextProps {
  children: ReactNode
}

export function SongDndContext({ children }: SongDndContextProps) {
  const [draggingSongs, setDraggingSongs] = useState<SongOutput[]>([]);

  const { addSongsToPlaylist } = useAddSongsToPlaylist();
  const { reorderPlaylistSongs } = useReorderPlaylistSongs();
  const { insertSongsToPlaylist } = useInsertSongsToPlaylist();
  const insertManyIntoQueue = usePipraPlaybackState(state => state.insertManyIntoQueue);
  const moveManyInQueue = usePipraPlaybackState(state => state.moveManyInQueue);
  const appendMany = usePipraPlaybackState(state => state.appendMany);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => {
        const activeData = e.active.data.current as DraggableData;
        setDraggingSongs(activeData.songs);
      }}
      onDragEnd={async (e) => {
        if (e.active.data.current && e.over?.data.current) {
          const activeData = e.active.data.current as DraggableData;
          const overData = e.over.data.current as DroppableData;
          /**
           * From playlist to other playlist in the library panel.
           * Append songs to the playlist
           */
          if ((activeData.type === 'playlistTableRow' || activeData.type === 'queueItem') && overData.type === 'playlistItem') {
            await addSongsToPlaylist(overData.playlistId, activeData.songs.map(it => it.id));
          }
          /**
           * From playlist to the same playlist.
           * Reorder songs
           */
          if (activeData.type === 'playlistTableRow' && overData.type === 'playlistTableRow') {
            const upperLowerPosition = getUpperLowerPosition(e.over.rect);
            const insertIndex = getTargetIndex(upperLowerPosition, overData.thisRowIndex);
            if (!isNil(insertIndex)) {
              reorderPlaylistSongs({
                playlistId: overData.playlistId,
                songIds: activeData.songs.map(it => it.id),
                newPosition: insertIndex,
              });
            }
          }
          /**
           * From queue to playlist
           */
          if (activeData.type === 'queueItem' && overData.type === 'playlistTableRow') {
            const upperLowerPosition = getUpperLowerPosition(e.over.rect);
            const insertIndex = getTargetIndex(upperLowerPosition, overData.thisRowIndex);
            if (!isNil(insertIndex)) {
              insertSongsToPlaylist({
                playlistId: overData.playlistId,
                songIds: activeData.songs.map(it => it.id),
                position: insertIndex,
              });
            }
          }
          /**
           * From playlist to queue
           * Insert songs into queue at the target index
           */
          if (activeData.type === 'playlistTableRow' && overData.type === 'queueItem') {
            const upperLowerPosition = getUpperLowerPosition(e.over.rect);
            const insertIndex = getTargetIndex(upperLowerPosition, overData.queueIndex);
            if (!isNil(insertIndex)) {
              // Add to queue
              insertManyIntoQueue(activeData.songs.map(it => it.id), insertIndex);
            }
          }
          /**
           * From queue to queue
           * Reorder songs in queue
           */
          if (activeData.type === 'queueItem' && overData.type === 'queueItem') {
            const upperLowerPosition = getUpperLowerPosition(e.over.rect);
            const insertIndex = getTargetIndex(upperLowerPosition, overData.queueIndex);
            if (!isNil(insertIndex)) {
              moveManyInQueue([activeData.queueIndex], insertIndex);
            }
          }
          if (activeData.type === 'playlistTableRow' && overData.type === 'emptyQueue') {
            appendMany(activeData.songs.map(it => it.id));
          }
        }
        // console.log('drag end: active', e.active, 'over', e.over);
        setDraggingSongs([]);
      }}
      collisionDetection={pointerWithin}
    >
      {children}
      <DragOverlay modifiers={[snapTopLeftToCursor]} dropAnimation={null}>
        {draggingSongs.length > 0 && (
          <div className="flex flex-row">
            <div className="cursor-copy h-8 w-8" />
            <div className="bg-muted rounded-md opacity-90 select-none px-2 py-1 mt-4 whitespace-normal max-w-64 break-words">
              {draggingSongs.length === 1 ? draggingSongs[0].title : `${draggingSongs.length} items`}
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
