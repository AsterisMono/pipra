import type { SongDraggableData } from '~pipra/components/mainPanel/songList/songRowRenderer';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useSensor, useSensors } from '@dnd-kit/core';
import { type ReactNode, useState } from 'react';
import { snapTopLeftToCursor } from '~pipra/lib/dndModifiers/snapTopLeftToCursor';

interface SongDndContextProps {
  children: ReactNode
}

export function SongDndContext({ children }: SongDndContextProps) {
  const [draggingSongs, setDraggingSongs] = useState<SongOutput[]>([]);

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
        setDraggingSongs((e.active.data.current as SongDraggableData | undefined)?.songs ?? []);
      }}
      onDragEnd={() => setDraggingSongs([])}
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
