import { Button } from '@brickhouse/ui/ui/button';
import { Film } from 'lucide-react';
import { useState } from 'react';
import { MediaPickerDialog, MediaPreview } from '@/features/media/components';
import { EDITOR_TEXT } from '../utils/editor-text';
import { asVideoValue } from '../utils/media-values';
import type { ControlProps } from './control-props';

/** A video from the media library; the same in every language. */
export const VideoControl = ({ value, onChange, describedBy }: ControlProps) => {
    const [picking, setPicking] = useState(false);
    const video = asVideoValue(value);
    const text = EDITOR_TEXT.video;

    return (
        <div className="grid gap-2">
            {video && <MediaPreview mediaId={video.mediaId} kind="video" className="h-24 w-40" />}
            <div className="flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPicking(true)}
                    aria-describedby={describedBy}
                >
                    <Film aria-hidden="true" />
                    {video ? text.replace : text.choose}
                </Button>
                {video && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => onChange(undefined)}>
                        {text.remove}
                    </Button>
                )}
            </div>
            <MediaPickerDialog
                open={picking}
                onOpenChange={setPicking}
                kind="video"
                selectedId={video?.mediaId}
                onSelect={(media) => onChange({ mediaId: media.id })}
            />
        </div>
    );
};
