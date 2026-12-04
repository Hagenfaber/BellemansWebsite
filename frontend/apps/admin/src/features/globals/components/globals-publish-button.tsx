import { Button } from '@brickhouse/ui/ui/button';
import { Rocket } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import type { FieldDefinition } from '@/features/content-model/types';
import { PublishSummaryDialog } from '@/features/editor/components';
import type { Issue } from '@/features/editor/types';
import { isPublishBlocking, issuesFromError, type PageLabelLookup } from '@/features/editor/utils';
import { isValidationError } from '@/lib/api/problem-details';
import { usePublishGlobalsMutation } from '../api/use-publish-globals-mutation';
import type { GlobalsEditorState } from '../hooks/use-globals-editor';
import { diffGlobals } from '../utils/globals-document';
import { GLOBALS_TEXT } from '../utils/globals-text';

type GlobalsPublishButtonProps = {
    state: GlobalsEditorState;
    fields: readonly FieldDefinition[];
    languageCodes: readonly string[];
    pageLabel: PageLabelLookup;
};

/** Saves, then shows every changed global (all screens) and what still blocks it, before publishing. */
export const GlobalsPublishButton = ({ state, fields, languageCodes, pageLabel }: GlobalsPublishButtonProps) => {
    const [open, setOpen] = useState(false);
    const [refused, setRefused] = useState<Issue[]>([]);
    const mutation = usePublishGlobalsMutation();
    const text = GLOBALS_TEXT.publish;
    const changes = diffGlobals(fields, state.server.published, state.editor.document, {
        pageLabel,
        languages: languageCodes,
    });

    const openDialog = async () => {
        setRefused([]);
        setOpen(true);
        if (!(await state.editor.autosave.flush())) {
            toast.error(text.saveFirst);
        }
    };

    const publish = async () => {
        try {
            state.load(await mutation.mutateAsync());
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
                text={text}
                changes={changes}
                blocking={refused.length > 0 ? refused : state.issues.filter(isPublishBlocking)}
                pending={mutation.isPending}
                onConfirm={() => void publish()}
            />
        </>
    );
};
