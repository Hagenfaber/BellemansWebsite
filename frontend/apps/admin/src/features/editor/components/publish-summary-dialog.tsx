import { Button } from '@brickhouse/ui/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@brickhouse/ui/ui/dialog';
import { APP_TEXT } from '@/lib/ui-text';
import type { Issue } from '../types';
import type { DocumentChange } from '../utils/document-change';
import { ChangeList } from './change-list';
import { FieldIssues } from './field-issues';

export type PublishSummaryText = {
    title: string;
    description: string;
    blocked: string;
    changes: (count: number) => string;
    nothing: string;
    confirm: string;
    pending: string;
};

type PublishSummaryDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    text: PublishSummaryText;
    changes: readonly DocumentChange[];
    blocking: readonly Issue[];
    pending: boolean;
    onConfirm: () => void;
};

const CHANGE_PREVIEW = 12;

/** What goes live (a readable diff) and what still blocks it, before publishing. */
export const PublishSummaryDialog = ({
    open,
    onOpenChange,
    text,
    changes,
    blocking,
    pending,
    onConfirm,
}: PublishSummaryDialogProps) => (
    <Dialog open={open} onOpenChange={(next) => !pending && onOpenChange(next)}>
        <DialogContent closeLabel={APP_TEXT.common.close} className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
            <DialogHeader>
                <DialogTitle>{text.title}</DialogTitle>
                <DialogDescription>{text.description}</DialogDescription>
            </DialogHeader>
            {blocking.length > 0 && (
                <div role="alert" className="rounded-md border border-amber-300 bg-amber-50 p-3">
                    <p className="mb-1 text-sm font-medium">{text.blocked}</p>
                    <FieldIssues id="publish-blocking" issues={blocking} />
                </div>
            )}
            <p className="text-sm font-medium">{changes.length > 0 ? text.changes(changes.length) : text.nothing}</p>
            <ChangeList changes={changes} limit={CHANGE_PREVIEW} />
            <DialogFooter>
                <Button variant="outline" onClick={() => onOpenChange(false)} disabled={pending}>
                    {APP_TEXT.common.cancel}
                </Button>
                <Button onClick={onConfirm} disabled={pending}>
                    {pending ? text.pending : text.confirm}
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);
