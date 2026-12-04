import { Input } from '@brickhouse/ui/ui/input';
import type { ControlProps } from './control-props';

/** A number within the schema's `min`, `max` and `step`; an empty box clears an optional value. */
export const NumberControl = ({ id, field, value, onChange, invalid, describedBy }: ControlProps) => (
    <Input
        id={id}
        type="number"
        inputMode="decimal"
        min={field.min}
        max={field.max}
        step={field.step ?? 'any'}
        value={typeof value === 'number' ? value : ''}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value === '' ? undefined : event.target.valueAsNumber)}
        className="w-40 bg-card"
    />
);
