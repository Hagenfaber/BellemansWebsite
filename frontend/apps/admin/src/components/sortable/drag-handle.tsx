import { GripVertical } from 'lucide-react';
import type { DragHandleProps } from './sortable-item';
import { SORTABLE_TEXT } from './sortable-text';

type DragHandleButtonProps = DragHandleProps & { label: string };

/** The grip that starts a drag; focusable, so the keyboard can move the item too. */
export const DragHandle = ({ label, ...handle }: DragHandleButtonProps) => (
    <button
        type="button"
        {...handle}
        aria-label={SORTABLE_TEXT.handle(label)}
        title={SORTABLE_TEXT.handle(label)}
        className="flex size-8 shrink-0 cursor-grab items-center justify-center rounded-md text-primary/60 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
    >
        <GripVertical className="size-4" aria-hidden="true" />
    </button>
);
