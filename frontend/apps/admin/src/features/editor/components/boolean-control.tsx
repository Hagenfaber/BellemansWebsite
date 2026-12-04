import { Switch } from '@brickhouse/ui/ui/switch';
import { EDITOR_TEXT } from '../utils/editor-text';
import type { ControlProps } from './control-props';

export const BooleanControl = ({ id, value, onChange, describedBy }: ControlProps) => (
    <div className="flex items-center gap-2">
        <Switch id={id} checked={value === true} onCheckedChange={onChange} aria-describedby={describedBy} />
        <span className="text-sm text-muted-foreground" aria-hidden="true">
            {value === true ? EDITOR_TEXT.fields.on : EDITOR_TEXT.fields.off}
        </span>
    </div>
);
