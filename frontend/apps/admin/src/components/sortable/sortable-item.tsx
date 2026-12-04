import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { HTMLAttributes, ReactNode } from 'react';

/** Spread on the drag handle: the keyboard and pointer listeners and the ARIA of a sortable button. */
export type DragHandleProps = HTMLAttributes<HTMLElement>;

type SortableItemProps = {
    id: string;
    children: (handle: DragHandleProps, isDragging: boolean) => ReactNode;
};

/** One item of a `SortableList`; only its handle starts a drag. */
export const SortableItem = ({ id, children }: SortableItemProps) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

    return (
        <div
            ref={setNodeRef}
            style={{ transform: CSS.Translate.toString(transform), transition }}
            className={isDragging ? 'relative z-10 opacity-80' : undefined}
        >
            {children({ ...attributes, ...listeners } as DragHandleProps, isDragging)}
        </div>
    );
};
