import { Button } from '@brickhouse/ui/ui/button';
import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { ImagePlus } from 'lucide-react';
import { useState } from 'react';
import { ALT_MAX_LENGTH } from '@/features/content-model/utils';
import { type MediaItem, MediaPickerDialog, MediaPreview } from '@/features/media/components';
import { useEditorContext } from '../context/editor-context';
import type { ImageValue } from '../types';
import { EDITOR_TEXT } from '../utils/editor-text';
import { asImageValue } from '../utils/media-values';
import { CharacterCount } from './character-count';
import type { ControlProps } from './control-props';

/** An image from the media library plus its alt text in this language. */
export const ImageControl = ({ id, language, value, onChange, invalid, describedBy, sourceValue }: ControlProps) => {
    const [picking, setPicking] = useState(false);
    const { languageName, languages } = useEditorContext();
    const image = asImageValue(value);
    const source = asImageValue(sourceValue);
    const text = EDITOR_TEXT.image;

    const choose = (media: MediaItem) =>
        onChange({ mediaId: media.id, alt: image?.alt || media.alt[language] || '' } satisfies ImageValue);

    return (
        <div className="grid gap-2">
            {image && <MediaPreview mediaId={image.mediaId} kind="image" className="h-28 w-44" />}
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPicking(true)}
                    aria-describedby={describedBy}
                >
                    <ImagePlus aria-hidden="true" />
                    {image ? text.replace : text.choose}
                </Button>
                {!image && source && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onChange({ mediaId: source.mediaId, alt: '' })}
                    >
                        {text.copyFromDefault(languageName(languages.defaultLanguage))}
                    </Button>
                )}
                {image && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => onChange(undefined)}>
                        {text.remove}
                    </Button>
                )}
            </div>
            {image && (
                <div className="grid gap-1">
                    <Label htmlFor={`${id}-alt`}>{text.alt}</Label>
                    <Input
                        id={`${id}-alt`}
                        value={image.alt}
                        onChange={(event) => onChange({ ...image, alt: event.target.value })}
                        aria-invalid={invalid}
                        aria-describedby={`${id}-alt-help ${id}-alt-count`}
                        className="bg-card"
                    />
                    <div className="flex justify-between gap-2">
                        <span id={`${id}-alt-help`} className="text-xs text-muted-foreground">
                            {text.altHelp}
                        </span>
                        <CharacterCount id={`${id}-alt-count`} length={image.alt.length} limit={ALT_MAX_LENGTH} />
                    </div>
                </div>
            )}
            <MediaPickerDialog
                open={picking}
                onOpenChange={setPicking}
                kind="image"
                selectedId={image?.mediaId}
                onSelect={choose}
            />
        </div>
    );
};
