import { SheetHeader, SheetTitle } from '@brickhouse/ui/ui/sheet';
import { type FormEvent, useEffect } from 'react';
import { formatFileSize } from '@/lib/format';
import { useMediaEditor } from '../hooks/use-media-editor';
import type { MediaDetail } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { AltTextFields } from './alt-text-fields';
import { DeleteMediaButton } from './delete-media-button';
import { FileNameField } from './file-name-field';
import { FocalPointSection } from './focal-point-section';
import { MediaMetadata } from './media-metadata';
import { MediaSaveBar } from './media-save-bar';
import { MediaUsagesList } from './media-usages-list';
import { PanelSection } from './panel-section';

type MediaDetailPanelProps = {
    media: MediaDetail;
    /** Told whenever the form gains or loses unsaved changes, so closing the sheet can ask first. */
    onChangedChange: (changed: boolean) => void;
    onDeleted: () => void;
};

/**
 * A loaded media item: the preview (with the focal point for an image), the editable name and alt
 * texts saved together, then the file's details, where it is used, and delete.
 */
export const MediaDetailPanel = ({ media, onChangedChange, onDeleted }: MediaDetailPanelProps) => {
    const editor = useMediaEditor(media);
    const text = MEDIA_TEXT.details;

    useEffect(() => {
        onChangedChange(editor.changed);
    }, [editor.changed, onChangedChange]);

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        editor.save();
    };

    return (
        <>
            <SheetHeader className="pr-8">
                <SheetTitle className="break-all text-primary">{media.fileName}</SheetTitle>
                <p className="text-sm text-muted-foreground">
                    {text.summary(MEDIA_TEXT.kinds[media.kind], formatFileSize(media.size))}
                </p>
            </SheetHeader>
            <form noValidate onSubmit={submit} className="grid gap-8">
                {media.kind === 'image' && (
                    <FocalPointSection media={media} value={editor.draft.focal} onChange={editor.setFocal} />
                )}
                {media.kind === 'video' && (
                    <video
                        src={media.url}
                        controls
                        preload="metadata"
                        aria-label={text.videoLabel(media.fileName)}
                        className="max-h-[60vh] w-full rounded-lg bg-black"
                    />
                )}
                <FileNameField
                    value={editor.draft.fileName}
                    error={editor.errors.fileName}
                    onChange={editor.setFileName}
                />
                <AltTextFields values={editor.draft.alt} errors={editor.errors} onChange={editor.setAlt} />
                <MediaSaveBar
                    changed={editor.changed}
                    canSave={editor.canSave}
                    isSaving={editor.isSaving}
                    onReset={editor.reset}
                />
            </form>
            <MediaMetadata media={media} />
            <PanelSection title={MEDIA_TEXT.usages.heading}>
                <MediaUsagesList usages={media.usages} />
            </PanelSection>
            <div className="border-t border-primary/10 pt-6">
                <DeleteMediaButton media={media} onDeleted={onDeleted} />
            </div>
        </>
    );
};
