import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { Textarea } from '@brickhouse/ui/ui/textarea';
import { cn } from '@brickhouse/ui/utils';
import { useId } from 'react';
import { FieldIssues } from '@/features/editor/components';
import type { Issue } from '@/features/editor/types';

type SettingTextFieldProps = {
    label: string;
    help?: string;
    value: string;
    onChange: (value: string) => void;
    issues?: readonly Issue[];
    /** Shows a counter; over the ideal length it turns amber (a hint, not a limit). */
    idealLength?: number;
    multiline?: boolean;
    disabled?: boolean;
};

/** A page setting text with its help, findings and an optional length counter. */
export const SettingTextField = ({
    label,
    help,
    value,
    onChange,
    issues = [],
    idealLength,
    multiline,
    disabled,
}: SettingTextFieldProps) => {
    const id = useId();
    const Control = multiline ? Textarea : Input;
    const describedBy = [help ? `${id}-help` : '', `${id}-issues`, idealLength ? `${id}-count` : '']
        .filter(Boolean)
        .join(' ');

    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{label}</Label>
            {help && (
                <p id={`${id}-help`} className="text-xs text-muted-foreground">
                    {help}
                </p>
            )}
            <Control
                id={id}
                value={value}
                disabled={disabled}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={issues.some((issue) => issue.severity === 'error')}
                aria-describedby={describedBy}
                className="bg-card"
            />
            <div className="flex justify-between gap-2">
                <FieldIssues id={`${id}-issues`} issues={issues} />
                {idealLength !== undefined && (
                    <span
                        id={`${id}-count`}
                        className={cn(
                            'text-xs tabular-nums',
                            value.length > idealLength ? 'text-amber-700' : 'text-muted-foreground',
                        )}
                    >
                        {value.length} / {idealLength}
                    </span>
                )}
            </div>
        </div>
    );
};
