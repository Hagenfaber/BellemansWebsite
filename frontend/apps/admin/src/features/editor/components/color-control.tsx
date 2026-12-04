import { Input } from '@brickhouse/ui/ui/input';
import { useEffect, useState } from 'react';
import { COLOR_PATTERN } from '@/features/content-model/utils';
import { EDITOR_TEXT } from '../utils/editor-text';
import type { ControlProps } from './control-props';

const FALLBACK = '#000000';

/**
 * A colour: the browser's picker and a hex field side by side. The hex field may hold an unfinished
 * code while typing; only a complete `#rrggbb` reaches the document.
 */
export const ColorControl = ({ id, field, value, onChange, invalid, describedBy }: ControlProps) => {
    const color = typeof value === 'string' ? value : '';
    const [draft, setDraft] = useState(color);
    useEffect(() => setDraft(color), [color]);
    const draftInvalid = draft !== '' && !COLOR_PATTERN.test(draft);

    const typeHex = (next: string) => {
        setDraft(next);
        if (next === '' && !field.required) {
            onChange(undefined);
            return;
        }

        if (COLOR_PATTERN.test(next)) {
            onChange(next.toLowerCase());
        }
    };

    return (
        <div className="flex items-center gap-2">
            <input
                type="color"
                aria-label={EDITOR_TEXT.color.picker}
                value={COLOR_PATTERN.test(color) ? color : FALLBACK}
                onChange={(event) => onChange(event.target.value.toLowerCase())}
                className="h-9 w-12 cursor-pointer rounded-md border border-input bg-card p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Input
                id={id}
                value={draft}
                placeholder="#000000"
                maxLength={7}
                spellCheck={false}
                aria-invalid={invalid || draftInvalid}
                aria-describedby={describedBy}
                onChange={(event) => typeHex(event.target.value.trim())}
                className="w-32 bg-card font-mono"
            />
            {draftInvalid && <span className="text-xs text-destructive">{EDITOR_TEXT.issues.invalidColor}</span>}
        </div>
    );
};
