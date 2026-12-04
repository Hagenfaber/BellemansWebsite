import { buttonVariants } from '@brickhouse/ui/ui/button';
import { cn } from '@brickhouse/ui/utils';
import { Upload } from 'lucide-react';
import { type ChangeEvent, type Ref, useId } from 'react';
import { useFileDrop } from '../hooks/use-file-drop';
import type { MediaKind } from '../types';
import { acceptAttribute } from '../utils/media-rules';
import { MEDIA_TEXT } from '../utils/media-text';

type UploadDropZoneProps = {
    onFiles: (files: File[]) => void;
    /** Only this kind; both when omitted. */
    kind?: MediaKind;
    multiple?: boolean;
    /** The file input, so another button (the page header's) can open the same file picker. */
    ref?: Ref<HTMLInputElement>;
    className?: string;
};

const dropPrompt = (isDragging: boolean, multiple: boolean): string => {
    if (isDragging) {
        return MEDIA_TEXT.upload.dropActive;
    }

    return multiple ? MEDIA_TEXT.upload.dropHere : MEDIA_TEXT.upload.dropHereOne;
};

/**
 * Drop files here, or choose them: the file input is visually hidden but stays in the tab order, and
 * its label is styled as the button, with the focus ring when the input has keyboard focus.
 */
export const UploadDropZone = ({ onFiles, kind, multiple = true, ref, className }: UploadDropZoneProps) => {
    const inputId = useId();
    const rulesId = useId();
    const { isDragging, handlers } = useFileDrop(onFiles);
    const text = MEDIA_TEXT.upload;

    const choose = (event: ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.currentTarget.files ?? []);
        // Cleared, so choosing the same file again (after an error) fires a change.
        event.currentTarget.value = '';
        if (files.length > 0) {
            onFiles(files);
        }
    };

    return (
        <div
            {...handlers}
            className={cn(
                'flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-primary/25 bg-card px-6 py-8 text-center transition-colors',
                isDragging && 'border-primary bg-accent/40',
                className,
            )}
        >
            <Upload aria-hidden="true" className="size-7 text-primary/60" />
            <p className="text-sm font-medium text-primary">{dropPrompt(isDragging, multiple)}</p>
            <input
                ref={ref}
                id={inputId}
                type="file"
                multiple={multiple}
                accept={acceptAttribute(kind)}
                aria-describedby={rulesId}
                onChange={choose}
                className="peer sr-only"
            />
            <label
                htmlFor={inputId}
                className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'cursor-pointer peer-focus-visible:ring-2 peer-focus-visible:ring-ring',
                )}
            >
                {multiple ? text.choose : text.chooseOne}
            </label>
            <p id={rulesId} className="text-xs text-muted-foreground">
                {text.rules[kind ?? 'all']}
            </p>
        </div>
    );
};
