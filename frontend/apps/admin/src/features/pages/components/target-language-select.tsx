import { Label } from '@brickhouse/ui/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@brickhouse/ui/ui/select';
import { useId } from 'react';
import { PAGES_TEXT } from '../utils/pages-text';

type TargetLanguageSelectProps = {
    options: { code: string; name: string }[];
    value: string | undefined;
    onChange: (code: string | undefined) => void;
};

const NONE = '__none__';

/** The language edited next to the default one (kept in the URL); "none" shows one column. */
export const TargetLanguageSelect = ({ options, value, onChange }: TargetLanguageSelectProps) => {
    const id = useId();
    if (options.length === 0) {
        return null;
    }

    return (
        <div className="flex items-center gap-2">
            <Label htmlFor={id} className="text-xs text-muted-foreground">
                {PAGES_TEXT.builder.targetLanguage}
            </Label>
            <Select value={value ?? NONE} onValueChange={(next) => onChange(next === NONE ? undefined : next)}>
                <SelectTrigger id={id} className="h-8 w-48">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={NONE}>{PAGES_TEXT.builder.noTarget}</SelectItem>
                    {options.map((option) => (
                        <SelectItem key={option.code} value={option.code}>
                            {option.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
};
