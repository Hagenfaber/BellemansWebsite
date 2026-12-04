import { Button } from '@brickhouse/ui/ui/button';
import type { MediaUpload } from '../hooks/use-media-uploads';
import { MEDIA_TEXT } from '../utils/media-text';
import { UploadProgressItem } from './upload-progress-item';

type UploadProgressListProps = {
    uploads: MediaUpload[];
    onDismiss: (id: string) => void;
    onClearFinished: () => void;
};

/** The running and finished uploads, newest first, with a way to clear the finished ones. */
export const UploadProgressList = ({ uploads, onDismiss, onClearFinished }: UploadProgressListProps) => {
    if (uploads.length === 0) {
        return null;
    }

    const hasFinished = uploads.some((upload) => upload.status !== 'uploading');

    return (
        <section aria-label={MEDIA_TEXT.upload.listLabel} className="grid gap-2">
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {uploads.map((upload) => (
                    <UploadProgressItem key={upload.id} upload={upload} onDismiss={onDismiss} />
                ))}
            </ul>
            {hasFinished && (
                <Button variant="link" size="sm" className="justify-self-start px-0" onClick={onClearFinished}>
                    {MEDIA_TEXT.upload.clearFinished}
                </Button>
            )}
        </section>
    );
};
