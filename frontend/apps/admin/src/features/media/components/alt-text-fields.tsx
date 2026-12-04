import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useLanguagesQuery } from '@/features/languages/api';
import type { FieldErrors } from '@/lib/api/problem-details';
import { altField } from '../utils/media-draft';
import { MEDIA_TEXT } from '../utils/media-text';
import { AltTextField } from './alt-text-field';

type AltTextFieldsProps = {
    /** Alt text per language code. */
    values: Record<string, string>;
    errors: FieldErrors;
    onChange: (language: string, text: string) => void;
};

/** One alt text field per language of the site, published or not, the default language first. */
export const AltTextFields = ({ values, errors, onChange }: AltTextFieldsProps) => {
    const { data: languages, error, isPending, refetch } = useLanguagesQuery();
    const text = MEDIA_TEXT.alt;
    const ordered = [...(languages ?? [])].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

    return (
        <fieldset className="grid gap-4">
            <legend className="mb-1 text-base font-semibold text-primary">{text.heading}</legend>
            <p className="-mt-2 text-xs text-muted-foreground">{text.hint}</p>
            {isPending && <LoadingBlock rows={1} />}
            {error && <QueryErrorMessage error={error} message={text.languagesLoadFailed} onRetry={refetch} />}
            {ordered.map((language) => (
                <AltTextField
                    key={language.code}
                    language={language}
                    value={values[language.code] ?? ''}
                    error={errors[altField(language.code)]}
                    onChange={(next) => onChange(language.code, next)}
                />
            ))}
        </fieldset>
    );
};
