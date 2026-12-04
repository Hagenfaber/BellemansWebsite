import { Button } from '@brickhouse/ui/ui/button';
import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { Link2 } from 'lucide-react';
import { useEditorContext } from '../context/editor-context';
import type { LinkValue } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';
import { asLinkValue } from '../utils/media-values';
import type { ControlProps } from './control-props';
import { LinkTargetEditor } from './link-target-editor';

/** A button or link: its text in this language and where it goes. */
export const LinkControl = ({ id, value, onChange, invalid, describedBy, sourceValue }: ControlProps) => {
    const { languageName, languages, pageOptions } = useEditorContext();
    const link = asLinkValue(value);
    const source = asLinkValue(sourceValue);
    const text = EDITOR_TEXT.link;

    if (!link) {
        const fresh: LinkValue = { label: '', target: { kind: 'page', pageId: pageOptions[0]?.id ?? '' } };
        return (
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onChange(fresh)}
                    aria-describedby={describedBy}
                >
                    <Link2 aria-hidden="true" />
                    {text.add}
                </Button>
                {source && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onChange({ label: '', target: source.target })}
                    >
                        {text.copyFromDefault(languageName(languages.defaultLanguage))}
                    </Button>
                )}
            </div>
        );
    }

    return (
        <div className="grid gap-3 rounded-md border border-input bg-card/60 p-3">
            <div className="grid gap-1">
                <Label htmlFor={`${id}-label`}>{text.label}</Label>
                <Input
                    id={`${id}-label`}
                    value={link.label}
                    aria-describedby={describedBy}
                    onChange={(event) => onChange({ ...link, label: event.target.value })}
                    className="bg-card"
                />
            </div>
            <LinkTargetEditor
                id={id}
                target={link.target}
                invalid={invalid}
                onChange={(target) => onChange({ ...link, target })}
            />
            <Button type="button" variant="ghost" size="sm" className="w-fit" onClick={() => onChange(undefined)}>
                {text.remove}
            </Button>
        </div>
    );
};
