import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@brickhouse/ui/ui/dialog';
import { Label } from '@brickhouse/ui/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { Link } from '@tanstack/react-router';
import { Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { APP_TEXT } from '@/lib/ui-text';
import { useDeletePageMutation } from '../api/use-delete-page-mutation';
import type { PageSummary } from '../types';
import { PAGES_TEXT } from '../utils/pages-text';
import { isPost } from '../utils/posts';

type DeletePageDialogProps = {
    page: PageSummary;
    title: string;
    /** The other pages, as redirect targets. */
    targets: { id: string; title: string }[];
    /** The posts under the page: a blog page with posts cannot be deleted until they are gone. */
    postCount?: number;
};

type BlockedDialogProps = { pageId: string; title: string; postCount: number; onClose: () => void };

/** Why a blog page with posts cannot be deleted, with the way to its posts. */
const BlockedDialog = ({ pageId, title, postCount, onClose }: BlockedDialogProps) => {
    const text = PAGES_TEXT.remove;

    return (
        <Dialog open onOpenChange={(next) => !next && onClose()}>
            <DialogContent role="alertdialog" closeLabel={APP_TEXT.common.close}>
                <DialogHeader>
                    <DialogTitle>{text.blockedTitle(title)}</DialogTitle>
                    <DialogDescription>{text.hasPosts(postCount)}</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} autoFocus>
                        {APP_TEXT.common.close}
                    </Button>
                    <Button asChild>
                        <Link to="/blog" search={{ blog: pageId }}>
                            {text.showPosts}
                        </Link>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

const NO_REDIRECT = '__none__';

/**
 * Deletes a page or post after confirmation, optionally sending its old addresses to another page (301).
 * A blog page that still has posts only explains why it cannot go yet.
 */
export const DeletePageDialog = ({ page, title, targets, postCount = 0 }: DeletePageDialogProps) => {
    const [open, setOpen] = useState(false);
    const [target, setTarget] = useState(NO_REDIRECT);
    const mutation = useDeletePageMutation();
    const selectId = useId();
    const text = PAGES_TEXT.remove;

    const confirm = () =>
        mutation.mutate(
            { pageId: page.id, redirectToPageId: target === NO_REDIRECT ? undefined : target },
            {
                onSuccess: () => {
                    toast.success(text.done(title));
                    setOpen(false);
                },
            },
        );

    return (
        <>
            <Button
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => setOpen(true)}
                aria-label={`${title}: ${PAGES_TEXT.overview.remove}`}
            >
                <Trash2 aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">{PAGES_TEXT.overview.remove}</span>
            </Button>
            {open && postCount > 0 && (
                <BlockedDialog pageId={page.id} title={title} postCount={postCount} onClose={() => setOpen(false)} />
            )}
            <ConfirmDialog
                open={open && postCount === 0}
                title={text.title(title)}
                description={isPost(page) ? text.postDescription : text.description}
                cancelLabel={APP_TEXT.common.cancel}
                confirmLabel={text.confirm}
                pendingLabel={text.pending}
                destructive
                pending={mutation.isPending}
                onCancel={() => setOpen(false)}
                onConfirm={confirm}
            >
                <div className="grid gap-1.5">
                    <Label htmlFor={selectId}>{text.redirectLabel}</Label>
                    <Select value={target} onValueChange={setTarget}>
                        <SelectTrigger id={selectId}>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={NO_REDIRECT}>{text.noRedirect}</SelectItem>
                            {targets.map((option) => (
                                <SelectItem key={option.id} value={option.id}>
                                    {option.title}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </ConfirmDialog>
        </>
    );
};
