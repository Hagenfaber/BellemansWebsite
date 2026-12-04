import { Button } from '@brickhouse/ui/ui/button';
import { DialogFooter } from '@brickhouse/ui/ui/dialog';
import { useState } from 'react';
import { FormError, useAppForm } from '@/components/form';
import { type FieldErrors, FORM_ERROR_FIELD } from '@/lib/api/problem-details';
import { APP_TEXT } from '@/lib/ui-text';
import { type CreatePageInput, createPageSchema } from '../api/use-create-page-mutation';
import { pagePath } from '../utils/page-paths';
import { PAGES_TEXT } from '../utils/pages-text';
import { slugify } from '../utils/slug';

type CreatePageFormProps = {
    defaultLanguage: string;
    onSubmit: (value: CreatePageInput) => Promise<void>;
    serverErrors: FieldErrors;
    onEdit: () => void;
    onCancel: () => void;
};

/** Title and slug; the slug follows the title until the editor changes it by hand. */
export const CreatePageForm = ({ defaultLanguage, onSubmit, serverErrors, onEdit, onCancel }: CreatePageFormProps) => {
    const [slugTouched, setSlugTouched] = useState(false);
    const text = PAGES_TEXT.create;
    const form = useAppForm({
        defaultValues: { title: '', slug: '' } as CreatePageInput,
        validators: { onChange: createPageSchema, onSubmit: createPageSchema },
        listeners: {
            onChange: ({ fieldApi }) => {
                onEdit();
                if (fieldApi.name === 'slug') {
                    setSlugTouched(true);
                }

                if (fieldApi.name === 'title' && !slugTouched) {
                    form.setFieldValue('slug', slugify(String(fieldApi.state.value)), { dontUpdateMeta: true });
                }
            },
        },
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
            <form.AppField name="title">
                {(field) => (
                    <field.TextField
                        label={text.titleLabel}
                        hint={text.titleHint}
                        serverError={serverErrors.title}
                        autoFocus
                    />
                )}
            </form.AppField>
            <form.Subscribe selector={(state) => state.values.slug}>
                {(slug) => (
                    <form.AppField name="slug">
                        {(field) => (
                            <field.TextField
                                label={text.slugLabel}
                                hint={text.slugHint(pagePath(slug || '…', defaultLanguage, defaultLanguage))}
                                serverError={serverErrors.slug}
                            />
                        )}
                    </form.AppField>
                )}
            </form.Subscribe>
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
