import { Button } from '@brickhouse/ui/ui/button';
import { ConfirmDialog } from '@brickhouse/ui/ui/confirm-dialog';
import { Star } from 'lucide-react';
import { FormError } from '@/components/form';
import { APP_TEXT } from '@/lib/ui-text';
import { useSetDefaultLanguageMutation } from '../api/use-set-default-language-mutation';
import { useConfirmedLanguageAction } from '../hooks/use-confirmed-language-action';
import type { Language } from '../types';
import { LANGUAGES_TEXT } from '../utils/languages-text';

type SetDefaultLanguageDialogProps = {
    language: Language;
    currentDefaultName: string;
};

export const SetDefaultLanguageDialog = ({ language, currentDefaultName }: SetDefaultLanguageDialogProps) => {
    const mutation = useSetDefaultLanguageMutation();
    const text = LANGUAGES_TEXT.setDefault;
    const action = useConfirmedLanguageAction({
        run: () => mutation.mutateAsync(language.code),
        successMessage: text.done(language.name),
    });

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                aria-label={text.open(language.name)}
                onClick={() => action.setOpen(true)}
            >
                <Star aria-hidden="true" />
                {text.action}
            </Button>
            <ConfirmDialog
                open={action.open}
                title={text.title(language.name)}
                description={text.description(language.name, currentDefaultName)}
                cancelLabel={APP_TEXT.common.cancel}
                confirmLabel={text.confirm}
                pendingLabel={text.pending}
                pending={mutation.isPending}
                onCancel={() => action.setOpen(false)}
                onConfirm={action.confirm}
            >
                <FormError message={action.error} />
            </ConfirmDialog>
        </>
    );
};
