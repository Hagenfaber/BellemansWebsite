import { Input } from '@brickhouse/ui/ui/input';
import type { ControlProps } from './control-props';

/** A one-line text. */
export const TextControl = ({ id, value, onChange, invalid, describedBy }: ControlProps) => (
    <Input
        id={id}
        value={typeof value === 'string' ? value : ''}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        className="bg-card"
    />
);
