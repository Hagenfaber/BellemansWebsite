import { Button } from '@brickhouse/ui/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@brickhouse/ui/ui/dialog';
import type { DocumentChange } from '../utils/document-change';
import { EDITOR_TEXT } from '../utils/editor-text';
import { ChangeList } from './change-list';

type ConflictDialogProps = {
    open: boolean;
    /** Who saved the newer version, and when (already formatted). */
    author: string;
    at: string;
    /** How the other version differs from this editor's. */
    changes: readonly DocumentChange[];
    busy: boolean;
    onKeepMine: () => void;
    onTakeTheirs: () => void;
};

const CHANGE_PREVIEW = 8;

/**
 * A save was refused because someone saved first. The user must choose; closing is not one of the
 * options, so nothing is silently lost or overwritten.
 */
export const ConflictDialog = ({ open, author, at, changes, busy, onKeepMine, onTakeTheirs }: ConflictDialogProps) => {
    const text = EDITOR_TEXT.conflict;

    return (
        <Dialog open={open}>
            <DialogContent
                role="alertdialog"
                onEscapeKeyDown={(event) => event.preventDefault()}
                onInteractOutside={(event) => event.preventDefault()}
                className="sm:max-w-2xl"
            >
                <DialogHeader>
                    <DialogTitle>{text.title}</DialogTitle>
                    <DialogDescription>{text.description(author, at)}</DialogDescription>
                </DialogHeader>
                <div className="max-h-72 overflow-y-auto">
                    <p className="mb-2 text-sm font-medium">{text.changes(changes.length)}</p>
                    <ChangeList changes={changes} limit={CHANGE_PREVIEW} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="grid gap-1">
                        <Button onClick={onKeepMine} disabled={busy} autoFocus>
                            {text.keepMine}
                        </Button>
                        <p className="text-xs text-muted-foreground">{text.keepMineHelp}</p>
                    </div>
                    <div className="grid gap-1">
                        <Button variant="outline" onClick={onTakeTheirs} disabled={busy}>
                            {text.takeTheirs}
                        </Button>
                        <p className="text-xs text-muted-foreground">{text.takeTheirsHelp}</p>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};
