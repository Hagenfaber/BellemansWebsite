import {
    closestCenter,
    DndContext,
    type DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { PropsWithChildren } from 'react';
import { SORTABLE_TEXT } from './sortable-text';

type SortableListProps = PropsWithChildren<{
    ids: readonly string[];
    /** For the screen-reader announcements: an item's name, e.g. "Kaart 2". */
    labelOf: (id: string) => string;
    onMove: (from: number, to: number) => void;
}>;

/** Pointer drag beyond a few pixels, so clicks on buttons inside an item still work. */
const POINTER_ACTIVATION = { distance: 6 };

/** A vertical list reordered by dragging or with the keyboard (space, arrows, space). */
export const SortableList = ({ ids, labelOf, onMove, children }: SortableListProps) => {
    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: POINTER_ACTIVATION }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );
    const indexOf = (id: string) => {
        const index = ids.indexOf(id);
        return index < 0 ? undefined : index;
    };

    const onDragEnd = ({ active, over }: DragEndEvent) => {
        const from = indexOf(String(active.id));
        const to = over ? indexOf(String(over.id)) : undefined;
        if (from !== undefined && to !== undefined && from !== to) {
            onMove(from, to);
        }
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={onDragEnd}
            accessibility={{
                announcements: SORTABLE_TEXT.announcements(labelOf, indexOf, ids.length),
                screenReaderInstructions: SORTABLE_TEXT.instructions,
            }}
        >
            <SortableContext items={[...ids]} strategy={verticalListSortingStrategy}>
                {children}
            </SortableContext>
        </DndContext>
    );
};
