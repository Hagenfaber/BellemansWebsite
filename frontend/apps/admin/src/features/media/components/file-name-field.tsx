import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { useId } from 'react';
import { MEDIA_TEXT } from '../utils/media-text';

type FileNameFieldProps = {
    value: string;
    error: string | undefined;
    onChange: (fileName: string) => void;
};

/** The file's name in the library; the stored file and its URL stay the same. */
export const FileNameField = ({ value, error, onChange }: FileNameFieldProps) => {
    const id = useId();
    const errorId = `${id}-error`;

    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{MEDIA_TEXT.details.fileNameLabel}</Label>
            <Input
                id={id}
                value={value}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={error !== undefined}
                aria-describedby={error ? errorId : undefined}
                onChange={(event) => onChange(event.target.value)}
                className="bg-card"
            />
            {error && (
                <p id={errorId} role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    );
};
