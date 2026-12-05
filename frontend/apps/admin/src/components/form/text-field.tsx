import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { useId } from 'react';
import { errorMessages } from './field-errors';
import { useFieldContext } from './form-context';

type TextFieldProps = {
    label: string;
    /** A short explanation under the label, read with the field. */
    hint?: string;
    /** The server's verdict on the last submit, shown with the field's own errors. */
    serverError?: string;
    autoComplete?: string;
    autoFocus?: boolean;
    /** `date` gives the browser's date picker; the value stays `YYYY-MM-DD`. */
    type?: 'text' | 'date';
};

export const TextField = ({
    label,
    hint,
    serverError,
    autoComplete = 'off',
    autoFocus,
    type = 'text',
}: TextFieldProps) => {
    const field = useFieldContext<string>();
    const id = useId();
    const shown = field.state.meta.isTouched ? errorMessages(field.state.meta.errors) : [];
    const messages = serverError ? [...shown, serverError] : shown;
    const hintId = `${id}-hint`;
    const errorId = `${id}-error`;
    const describedBy = [hint ? hintId : '', messages.length ? errorId : ''].filter(Boolean).join(' ');

    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {hint && (
                <p id={hintId} className="text-xs text-muted-foreground">
                    {hint}
                </p>
            )}
            <Input
                id={id}
                type={type}
                name={field.name}
                value={field.state.value}
                onChange={(event) => field.handleChange(event.target.value)}
                onBlur={field.handleBlur}
                aria-invalid={messages.length > 0}
                aria-describedby={describedBy || undefined}
                autoComplete={autoComplete}
                autoFocus={autoFocus}
                className={type === 'date' ? 'w-fit bg-card' : 'bg-card'}
            />
            {messages.length > 0 && (
                <p id={errorId} role="alert" className="text-sm text-destructive">
                    {messages.join(' ')}
                </p>
            )}
        </div>
    );
};
