import { Textarea } from '@brickhouse/ui/ui/textarea';
import { cn } from '@brickhouse/ui/utils';
import type { TextareaHTMLAttributes } from 'react';
import { useAutoGrow } from '../hooks/use-auto-grow';
import { submitOnModifierEnter } from '../utils/keyboard';

type AutoGrowTextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> & {
    value: string;
    onValueChange: (value: string) => void;
};

/** A multi-line field that grows with its text; Ctrl+Enter saves. */
export const AutoGrowTextarea = ({ value, onValueChange, className, ...props }: AutoGrowTextareaProps) => {
    const ref = useAutoGrow(value);

    return (
        <Textarea
            ref={ref}
            rows={3}
            value={value}
            onChange={(event) => onValueChange(event.target.value)}
            onKeyDown={submitOnModifierEnter}
            className={cn('max-h-[70vh] resize-none overflow-y-auto bg-card', className)}
            {...props}
        />
    );
};
