import { Button } from '@brickhouse/ui/ui/button';
import { Redo2, Undo2 } from 'lucide-react';
import { EDITOR_TEXT } from '../utils/editor-text';

type UndoRedoButtonsProps = {
    canUndo: boolean;
    canRedo: boolean;
    onUndo: () => void;
    onRedo: () => void;
};

export const UndoRedoButtons = ({ canUndo, canRedo, onUndo, onRedo }: UndoRedoButtonsProps) => {
    const text = EDITOR_TEXT.history;

    return (
        <div className="flex gap-1">
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onUndo}
                disabled={!canUndo}
                aria-label={text.undo}
                title={`${text.undo} (${text.undoShortcut})`}
                aria-keyshortcuts="Control+Z"
            >
                <Undo2 aria-hidden="true" />
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onRedo}
                disabled={!canRedo}
                aria-label={text.redo}
                title={`${text.redo} (${text.redoShortcut})`}
                aria-keyshortcuts="Control+Shift+Z"
            >
                <Redo2 aria-hidden="true" />
            </Button>
        </div>
    );
};
