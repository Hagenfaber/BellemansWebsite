import { Button } from '@brickhouse/ui/ui/button';
import { DialogFooter } from '@brickhouse/ui/ui/dialog';
import { FormError, useAppForm } from '@/components/form';
import { type FieldErrors, FORM_ERROR_FIELD } from '@/lib/api/problem-details';
import { APP_TEXT } from '@/lib/ui-text';
import { type RenameLanguageInput, renameLanguageSchema } from '../utils/language-schemas';
import { LANGUAGES_TEXT } from '../utils/languages-text';

type RenameLanguageFormProps = {
    name: string;
    onSubmit: (value: RenameLanguageInput) => Promise<void>;
    serverErrors: FieldErrors;
    onEdit: () => void;
    onCancel: () => void;
};

export const RenameLanguageForm = ({ name, onSubmit, serverErrors, onEdit, onCancel }: RenameLanguageFormProps) => {
    const text = LANGUAGES_TEXT.rename;
    const form = useAppForm({
        defaultValues: { name } as RenameLanguageInput,
        validators: { onChange: renameLanguageSchema, onSubmit: renameLanguageSchema },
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
            <form.AppField name="name">
                {(field) => <field.TextField label={text.nameLabel} serverError={serverErrors.name} autoFocus />}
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
