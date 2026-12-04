import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { DynamicIcon, type IconName } from 'lucide-react/dynamic';
import { EDITOR_TEXT } from '../utils/editor-text';
import type { ControlProps } from './control-props';

/** Radix Select needs a non-empty value for the "nothing chosen" option. */
const NONE = '__none__';

/** A select or icon field: one of the schema's options; an optional one can be cleared. */
export const ChoiceControl = ({ id, field, value, onChange, invalid, describedBy }: ControlProps) => {
    const current = typeof value === 'string' && value ? value : NONE;
    const showIcons = field.kind === 'icon';

    return (
        <Select value={current} onValueChange={(next) => onChange(next === NONE ? undefined : next)}>
            <SelectTrigger id={id} aria-invalid={invalid} aria-describedby={describedBy} className="w-full sm:w-72">
                <SelectValue placeholder={EDITOR_TEXT.fields.chooseOption} />
            </SelectTrigger>
            <SelectContent>
                {!field.required && <SelectItem value={NONE}>{EDITOR_TEXT.fields.noOption}</SelectItem>}
                {field.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        <span className="flex items-center gap-2">
                            {showIcons && (
                                <DynamicIcon name={option.value as IconName} className="size-4" aria-hidden="true" />
                            )}
                            {option.label}
                        </span>
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
};
