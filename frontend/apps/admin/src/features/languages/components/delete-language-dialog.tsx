import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Trash2 } from 'lucide-react';
import { useId } from 'react';
import { FormError } from '@/components/form';
import { APP_TEXT } from '@/lib/ui-text';
import { useDeleteLanguageMutation } from '../api/use-delete-language-mutation';
import { useConfirmedLanguageAction } from '../hooks/use-confirmed-language-action';
import type { Language } from '../types';
import { LANGUAGES_TEXT } from '../utils/languages-text';

type DeleteLanguageDialogProps = {
    language: Language;
};

/** Deletes a language after confirmation. Locked for the default language, with the reason read out. */
export const DeleteLanguageDialog = ({ language }: DeleteLanguageDialogProps) => {
    const mutation = useDeleteLanguageMutation();
    const text = LANGUAGES_TEXT.remove;
    const lockedHintId = useId();
    const action = useConfirmedLanguageAction({
        run: () => mutation.mutateAsync(language.code),
        successMessage: text.done(language.name),
    });

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                aria-label={text.open(language.name)}
                aria-describedby={language.isDefault ? lockedHintId : undefined}
                disabled={language.isDefault}
                title={language.isDefault ? text.defaultCannotBeDeleted : undefined}
                onClick={() => action.setOpen(true)}
            >
                <Trash2 aria-hidden="true" />
                {text.action}
            </Button>
            {language.isDefault && (
                <span id={lockedHintId} className="sr-only">
                    {text.defaultCannotBeDeleted}
                </span>
            )}
            <ConfirmDialog
                open={action.open}
                title={text.title(language.name)}
                description={text.description(language.name)}
                cancelLabel={APP_TEXT.common.cancel}
                confirmLabel={text.confirm}
                pendingLabel={text.pending}
                destructive
                pending={mutation.isPending}
                onCancel={() => action.setOpen(false)}
                onConfirm={action.confirm}
            >
                <FormError message={action.error} />
            </ConfirmDialog>
        </>
    );
};
