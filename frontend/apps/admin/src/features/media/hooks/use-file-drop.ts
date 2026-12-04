import { type DragEvent, useState } from 'react';

type FileDropHandlers = {
    onDragEnter: (event: DragEvent<HTMLElement>) => void;
    onDragOver: (event: DragEvent<HTMLElement>) => void;
    onDragLeave: (event: DragEvent<HTMLElement>) => void;
    onDrop: (event: DragEvent<HTMLElement>) => void;
};

type UseFileDropReturn = {
    /** Files are being dragged over the zone. */
    isDragging: boolean;
    handlers: FileDropHandlers;
};

const carriesFiles = (event: DragEvent<HTMLElement>): boolean => event.dataTransfer.types.includes('Files');

/** Whether the pointer left the zone itself, rather than moving onto one of its children. */
const leftZone = (event: DragEvent<HTMLElement>): boolean =>
    !(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget));

/** Turns an element into a drop zone for files; dragged text or links are left to the browser. */
export const useFileDrop = (onFiles: (files: File[]) => void): UseFileDropReturn => {
    const [isDragging, setDragging] = useState(false);

    const accept = (event: DragEvent<HTMLElement>) => {
        if (!carriesFiles(event)) {
            return;
        }

        event.preventDefault();
        event.dataTransfer.dropEffect = 'copy';
        setDragging(true);
    };

    const handlers: FileDropHandlers = {
        onDragEnter: accept,
        onDragOver: accept,
        onDragLeave: (event) => {
            if (leftZone(event)) {
                setDragging(false);
            }
        },
        onDrop: (event) => {
            event.preventDefault();
            setDragging(false);
            const files = Array.from(event.dataTransfer.files);
            if (files.length > 0) {
                onFiles(files);
            }
        },
    };

    return { isDragging, handlers };
};
