import { AutoGrowTextarea } from './auto-grow-textarea';
import type { ControlProps } from './control-props';

/** Plain text with line breaks, growing with its content. */
export const LongTextControl = ({ id, value, onChange, invalid, describedBy }: ControlProps) => (
    <AutoGrowTextarea
        id={id}
        value={typeof value === 'string' ? value : ''}
        onValueChange={onChange}
        aria-invalid={invalid}
        aria-describedby={describedBy}
    />
);
