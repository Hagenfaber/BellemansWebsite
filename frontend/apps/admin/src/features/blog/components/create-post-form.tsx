import { Button } from '@brickhouse/ui/ui/button';
import { DialogFooter } from '@brickhouse/ui/ui/dialog';
import { Label } from '@brickhouse/ui/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { useId, useState } from 'react';
import { errorMessages, FormError, useAppForm } from '@/components/form';
import type { PageSummary } from '@/features/pages/types';
import { PAGES_TEXT, pageTitle, pathInLanguage, postPath, slugify } from '@/features/pages/utils';
import { type FieldErrors, FORM_ERROR_FIELD } from '@/lib/api/problem-details';
import { APP_TEXT } from '@/lib/ui-text';
import { type CreatePostInput, createPostSchema } from '../api/use-create-post-mutation';
import { BLOG_TEXT } from '../utils/blog-text';

type CreatePostFormProps = {
    /** Every page and post: the blog page options and the address example. */
    pages: readonly PageSummary[];
    /** The pages a post can go under. */
    blogPages: readonly PageSummary[];
    defaultLanguage: string;
    initial: Pick<CreatePostInput, 'parentId' | 'date'>;
    onSubmit: (value: CreatePostInput) => Promise<void>;
    serverErrors: FieldErrors;
    onEdit: () => void;
    onCancel: () => void;
};

/** Title, slug, blog page and date; the slug follows the title until the editor changes it by hand. */
export const CreatePostForm = ({
    pages,
    blogPages,
    defaultLanguage,
    initial,
    onSubmit,
    serverErrors,
    onEdit,
    onCancel,
}: CreatePostFormProps) => {
    const [slugTouched, setSlugTouched] = useState(false);
    const blogId = useId();
    const text = BLOG_TEXT.form;
    const form = useAppForm({
        defaultValues: { title: '', slug: '', ...initial } as CreatePostInput,
        validators: { onChange: createPostSchema, onSubmit: createPostSchema },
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
    const examplePath = (slug: string, parentId: string) => {
        const blogPath = parentId ? pathInLanguage(pages, parentId, defaultLanguage, defaultLanguage) : undefined;
        return postPath(blogPath ?? '/…', slug || '…');
    };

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
            <form.Field name="parentId">
                {(field) => {
                    const messages = [
                        ...(field.state.meta.isTouched ? errorMessages(field.state.meta.errors) : []),
                        ...(serverErrors.parentId ? [serverErrors.parentId] : []),
                    ];
                    return (
                        <div className="grid gap-1.5">
                            <Label htmlFor={blogId}>{text.blogLabel}</Label>
                            <p id={`${blogId}-hint`} className="text-xs text-muted-foreground">
                                {text.blogHint}
                            </p>
                            <Select
                                value={field.state.value || undefined}
                                onValueChange={(value) => {
                                    field.handleChange(value);
                                    field.handleBlur();
                                }}
                            >
                                <SelectTrigger
                                    id={blogId}
                                    aria-invalid={messages.length > 0}
                                    aria-describedby={`${blogId}-hint${messages.length ? ` ${blogId}-error` : ''}`}
                                    className="bg-card"
                                >
                                    <SelectValue placeholder={text.blogPlaceholder} />
                                </SelectTrigger>
                                <SelectContent>
                                    {blogPages.map((page) => (
                                        <SelectItem key={page.id} value={page.id}>
                                            {pageTitle(page, defaultLanguage)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {messages.length > 0 && (
                                <p id={`${blogId}-error`} role="alert" className="text-sm text-destructive">
                                    {messages.join(' ')}
                                </p>
                            )}
                        </div>
                    );
                }}
            </form.Field>
            <form.Subscribe selector={(state) => [state.values.slug, state.values.parentId] as const}>
                {([slug, parentId]) => (
                    <form.AppField name="slug">
                        {(field) => (
                            <field.TextField
                                label={PAGES_TEXT.create.slugLabel}
                                hint={PAGES_TEXT.create.slugHint(examplePath(slug, parentId))}
                                serverError={serverErrors.slug}
                            />
                        )}
                    </form.AppField>
                )}
            </form.Subscribe>
            <form.AppField name="date">
                {(field) => (
                    <field.TextField
                        type="date"
                        label={text.dateLabel}
                        hint={text.dateHint}
                        serverError={serverErrors.date}
                    />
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
