import { Label } from '@brickhouse/ui/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { useId } from 'react';
import { REDIRECT_STATUS_CODES } from '../utils/redirect-rules';
import { REDIRECTS_TEXT } from '../utils/redirects-text';

type RedirectStatusSelectProps = {
    value: number;
    onChange: (statusCode: number) => void;
    /** The field's own error or the server's verdict on the last submit. */
    error?: string;
};

/** 301 or 302, with what each means for visitors and search engines. */
export const RedirectStatusSelect = ({ value, onChange, error }: RedirectStatusSelectProps) => {
    const id = useId();
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const text = REDIRECTS_TEXT.form;

    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{text.statusLabel}</Label>
            <p id={hintId} className="text-xs text-muted-foreground">
                {text.statusHint}
            </p>
            <Select value={String(value)} onValueChange={(next) => onChange(Number(next))}>
                <SelectTrigger
                    id={id}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${hintId} ${errorId}` : hintId}
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {REDIRECT_STATUS_CODES.map((code) => (
                        <SelectItem key={code} value={String(code)}>
                            {REDIRECTS_TEXT.status[code]}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {error && (
                <p id={errorId} role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
};
