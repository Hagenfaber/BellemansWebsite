import { Button } from '@brickhouse/ui/ui/button';
import { Rocket } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { PublishSummaryDialog } from '@/features/editor/components';
import type { Issue } from '@/features/editor/types';
import { isPublishBlocking, issuesFromError } from '@/features/editor/utils';
import { isValidationError } from '@/lib/api/problem-details';
import { usePublishPageMutation } from '../api/use-publish-page-mutation';
import type { BuilderSession } from '../types';
import { diffPages } from '../utils/page-diff';
import { PAGES_TEXT } from '../utils/pages-text';

type PublishDialogProps = { session: BuilderSession };

/** Saves, then shows what goes live and what still blocks it, before publishing the page. */
export const PublishDialog = ({ session }: PublishDialogProps) => {
    const [open, setOpen] = useState(false);
    const [refused, setRefused] = useState<Issue[]>([]);
    const mutation = usePublishPageMutation(session.server.id);
    const text = PAGES_TEXT.publish;
    const changes = diffPages(session.server.published, session.document, session.model, {
        pageLabel: session.pageLabel,
        languages: session.languageCodes,
    });

    const openDialog = async () => {
        setRefused([]);
        setOpen(true);
        if (!(await session.flush())) {
            toast.error(text.saveFirst);
        }
    };

    const publish = async () => {
        try {
            session.load(await mutation.mutateAsync());
            toast.success(text.done);
            setOpen(false);
        } catch (error) {
            if (isValidationError(error)) {
                setRefused(issuesFromError(error));
            }
        }
    };

    return (
        <>
            <Button onClick={() => void openDialog()}>
                <Rocket aria-hidden="true" />
                {text.open}
            </Button>
            <PublishSummaryDialog
                open={open}
                onOpenChange={setOpen}
                text={{ ...text, description: session.server.published ? text.description : text.firstPublish }}
                changes={changes}
                blocking={refused.length > 0 ? refused : session.issues.filter(isPublishBlocking)}
                pending={mutation.isPending}
                onConfirm={() => void publish()}
            />
        </>
    );
};
