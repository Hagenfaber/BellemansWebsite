import { Badge } from '@brickhouse/ui/ui/badge';
import { Label } from '@brickhouse/ui/ui/label';
import { Textarea } from '@brickhouse/ui/ui/textarea';
import { cn } from '@brickhouse/ui/utils';
import { useId } from 'react';
import { ALT_MAX_LENGTH } from '@/features/content-model/utils';
import type { Language } from '@/features/languages/types';
import { MEDIA_TEXT } from '../utils/media-text';

type AltTextFieldProps = {
    language: Pick<Language, 'code' | 'name' | 'isDefault'>;
    value: string;
    error: string | undefined;
    onChange: (text: string) => void;
};

/** The alt text in one language, at most 500 characters, with the count read along with the field. */
export const AltTextField = ({ language, value, error, onChange }: AltTextFieldProps) => {
    const id = useId();
    const counterId = `${id}-counter`;
    const errorId = `${id}-error`;
    const text = MEDIA_TEXT.alt;
    const atLimit = value.length >= ALT_MAX_LENGTH;

    return (
        <div className="grid gap-1.5">
            <div className="flex flex-wrap items-center gap-2">
                <Label htmlFor={id}>{text.label(language.name)}</Label>
                {language.isDefault && <Badge variant="outline">{text.defaultLanguage}</Badge>}
            </div>
            <Textarea
                id={id}
                lang={language.code}
                value={value}
                rows={2}
                maxLength={ALT_MAX_LENGTH}
                aria-invalid={error !== undefined}
                aria-describedby={error ? `${counterId} ${errorId}` : counterId}
                onChange={(event) => onChange(event.target.value)}
                className="bg-card"
            />
            <span
                id={counterId}
                className={cn(
                    'justify-self-end text-xs tabular-nums',
                    atLimit ? 'font-medium text-destructive' : 'text-muted-foreground',
                )}
            >
                {text.counter(value.length, ALT_MAX_LENGTH)}
            </span>
            {error && (
                <p id={errorId} role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
};
