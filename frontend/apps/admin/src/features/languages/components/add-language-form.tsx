import { Button } from '@brickhouse/ui/ui/button';
import { DialogFooter } from '@brickhouse/ui/ui/dialog';
import { FormError, useAppForm } from '@/components/form';
import { type FieldErrors, FORM_ERROR_FIELD } from '@/lib/api/problem-details';
import { APP_TEXT } from '@/lib/ui-text';
import { type CreateLanguageInput, createLanguageSchema } from '../utils/language-schemas';
import { LANGUAGES_TEXT } from '../utils/languages-text';

type AddLanguageFormProps = {
    onSubmit: (value: CreateLanguageInput) => Promise<void>;
    serverErrors: FieldErrors;
    /** Any edit makes the last submit's server errors stale. */
    onEdit: () => void;
    onCancel: () => void;
};

export const AddLanguageForm = ({ onSubmit, serverErrors, onEdit, onCancel }: AddLanguageFormProps) => {
    const text = LANGUAGES_TEXT.add;
    const form = useAppForm({
        defaultValues: { code: '', name: '' } as CreateLanguageInput,
        validators: { onChange: createLanguageSchema, onSubmit: createLanguageSchema },
        listeners: { onChange: onEdit },
        onSubmit: ({ value }) => onSubmit(value),
    });

    return (
        <form
            noValidate
            className="grid gap-4"
            onSubmit={(event) => {
                event.preventDefault();
                event.stopPropagation();
                form.handleSubmit();
            }}
        >
            <form.AppField name="code">
                {(field) => (
                    <field.TextField
                        label={text.codeLabel}
                        hint={text.codeHint}
                        serverError={serverErrors.code}
                        autoFocus
                    />
                )}
            </form.AppField>
            <form.AppField name="name">
                {(field) => (
                    <field.TextField label={text.nameLabel} hint={text.nameHint} serverError={serverErrors.name} />
                )}
            </form.AppField>
            <FormError message={serverErrors[FORM_ERROR_FIELD]} />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel}>
                    {APP_TEXT.common.cancel}
                </Button>
                <form.AppForm>
                    <form.SubmitButton label={text.submit} pendingLabel={text.submitting} />
                </form.AppForm>
            </DialogFooter>
        </form>
    );
};
