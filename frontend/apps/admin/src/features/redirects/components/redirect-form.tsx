import { Button } from '@brickhouse/ui/ui/button';
import { DialogFooter } from '@brickhouse/ui/ui/dialog';
import { FormError, useAppForm } from '@/components/form';
import { type FieldErrors, FORM_ERROR_FIELD } from '@/lib/api/problem-details';
import { APP_TEXT } from '@/lib/ui-text';
import { redirectSchema } from '../utils/redirect-schema';
import { REDIRECTS_TEXT } from '../utils/redirects-text';
import type { RedirectFormValues } from '../utils/validate-redirect';
import { RedirectStatusSelect } from './redirect-status-select';

type RedirectFormProps = {
    initialValues: RedirectFormValues;
    submitLabel: string;
    submittingLabel: string;
    onSubmit: (value: RedirectFormValues) => Promise<void>;
    serverErrors: FieldErrors;
    /** Any edit makes the last submit's server errors stale. */
    onEdit: () => void;
    onCancel: () => void;
};

export const RedirectForm = ({
    initialValues,
    submitLabel,
    submittingLabel,
    onSubmit,
    serverErrors,
    onEdit,
    onCancel,
}: RedirectFormProps) => {
    const text = REDIRECTS_TEXT.form;
    const form = useAppForm({
        defaultValues: initialValues,
        validators: { onChange: redirectSchema, onSubmit: redirectSchema },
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
            <form.AppField name="fromPath">
                {(field) => (
                    <field.TextField
                        label={text.fromLabel}
                        hint={text.fromHint}
                        serverError={serverErrors.fromPath}
                        autoFocus
                    />
                )}
            </form.AppField>
            <form.AppField name="toPath">
                {(field) => (
                    <field.TextField label={text.toLabel} hint={text.toHint} serverError={serverErrors.toPath} />
                )}
            </form.AppField>
            <form.Field name="statusCode">
                {(field) => (
                    <RedirectStatusSelect
                        value={field.state.value}
                        onChange={field.handleChange}
                        error={serverErrors.statusCode}
                    />
                )}
            </form.Field>
            <FormError message={serverErrors[FORM_ERROR_FIELD]} />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel}>
                    {APP_TEXT.common.cancel}
                </Button>
                <form.AppForm>
                    <form.SubmitButton label={submitLabel} pendingLabel={submittingLabel} />
                </form.AppForm>
            </DialogFooter>
        </form>
    );
};
