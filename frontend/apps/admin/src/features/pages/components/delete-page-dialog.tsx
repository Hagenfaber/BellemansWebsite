import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Label } from '@brickhouse/ui/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { toast } from 'sonner';
import { APP_TEXT } from '@/lib/ui-text';
import { useDeletePageMutation } from '../api/use-delete-page-mutation';
import type { PageSummary } from '../types';
import { PAGES_TEXT } from '../utils/pages-text';

type DeletePageDialogProps = {
    page: PageSummary;
    title: string;
    /** The other pages, as redirect targets. */
    targets: { id: string; title: string }[];
};

const NO_REDIRECT = '__none__';

/** Deletes a page after confirmation, optionally sending its old addresses to another page (301). */
export const DeletePageDialog = ({ page, title, targets }: DeletePageDialogProps) => {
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
            <ConfirmDialog
                open={open}
                title={text.title(title)}
                description={text.description}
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
