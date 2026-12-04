import { useEffect } from 'react';

/** Text fields keep their own undo; the document's undo applies everywhere else. */
const isEditableTarget = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement &&
    (target.isContentEditable ||
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT');

/** Ctrl/Cmd+Z undoes and Ctrl/Cmd+Shift+Z or Ctrl+Y redoes a document edit, outside text fields. */
export const useUndoShortcuts = (undo: () => void, redo: () => void): void => {
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            const modifier = event.ctrlKey || event.metaKey;
            if (!modifier || isEditableTarget(event.target)) {
                return;
            }

            const key = event.key.toLowerCase();
            if (key !== 'z' && key !== 'y') {
                return;
            }

            event.preventDefault();
            if (key === 'y' || event.shiftKey) {
                redo();
                return;
            }

            undo();
        };

        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [undo, redo]);
};
