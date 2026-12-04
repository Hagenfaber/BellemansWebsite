import { Button } from '@brickhouse/ui/ui/button';
import { Progress } from '@brickhouse/ui/ui/progress';
import { cn } from '@brickhouse/ui/utils';
import { CircleAlert, CircleCheck, LoaderCircle, X } from 'lucide-react';
import type { MediaUpload, MediaUploadStatus } from '../hooks/use-media-uploads';
import { MEDIA_TEXT } from '../utils/media-text';

type UploadProgressItemProps = {
    upload: MediaUpload;
    onDismiss: (id: string) => void;
};

const STATUS_ICONS = {
    uploading: { Icon: LoaderCircle, className: 'animate-spin text-primary motion-reduce:animate-none' },
    done: { Icon: CircleCheck, className: 'text-primary' },
    error: { Icon: CircleAlert, className: 'text-destructive' },
} satisfies Record<MediaUploadStatus, { Icon: typeof X; className: string }>;

/** One file of the upload list: its progress while it uploads, then "Geüpload" or why it failed. */
export const UploadProgressItem = ({ upload, onDismiss }: UploadProgressItemProps) => {
    const text = MEDIA_TEXT.upload;
    const percent = Math.round(upload.progress * 100);
    const { Icon, className } = STATUS_ICONS[upload.status];
    const uploading = upload.status === 'uploading';

    return (
        <li className="grid gap-2 rounded-lg border border-primary/10 bg-card p-3">
            <div className="flex items-center gap-2">
                <Icon aria-hidden="true" className={cn('size-4 shrink-0', className)} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium" title={upload.fileName}>
                    {upload.fileName}
                </span>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-7"
                    aria-label={uploading ? text.cancel(upload.fileName) : text.dismiss(upload.fileName)}
                    onClick={() => onDismiss(upload.id)}
                >
                    <X aria-hidden="true" />
                </Button>
            </div>
            {uploading && (
                <>
                    <Progress value={percent} aria-label={text.progressLabel(upload.fileName)} />
                    <span className="text-xs text-muted-foreground">{text.uploading(percent)}</span>
                </>
            )}
            {upload.status === 'done' && <span className="text-xs text-primary">{text.done}</span>}
            {upload.status === 'error' && (
                <p role="alert" className="text-xs text-destructive">
                    {upload.error}
                </p>
            )}
        </li>
    );
};
