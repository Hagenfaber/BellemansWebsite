import { Button } from '@brickhouse/ui/ui/button';
import { Input } from '@brickhouse/ui/ui/input';
import { Label } from '@brickhouse/ui/ui/label';
import { Check, Copy } from 'lucide-react';
import { useId } from 'react';
import { type CopyStatus, useCopyToClipboard } from '../hooks/use-copy-to-clipboard';
import { MEDIA_TEXT } from '../utils/media-text';

type MediaUrlFieldProps = {
    url: string;
};

const copyMessage = (status: CopyStatus): string => {
    if (status === 'idle') {
        return '';
    }

    return status === 'copied' ? MEDIA_TEXT.metadata.copied : MEDIA_TEXT.metadata.copyFailed;
};

/** The public URL, selectable, with a copy button whose outcome is shown and announced. */
export const MediaUrlField = ({ url }: MediaUrlFieldProps) => {
    const id = useId();
    const { status, copy } = useCopyToClipboard();
    const text = MEDIA_TEXT.metadata;

    return (
        <div className="grid gap-1.5">
            <Label htmlFor={id}>{text.url}</Label>
            <div className="flex items-center gap-2">
                <Input
                    id={id}
                    readOnly
                    value={url}
                    onFocus={(event) => event.currentTarget.select()}
                    className="bg-card font-mono text-xs"
                />
                <Button type="button" variant="outline" size="icon" aria-label={text.copy} onClick={() => copy(url)}>
                    {status === 'copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                </Button>
            </div>
            <span role="status" className="min-h-4 text-xs text-muted-foreground">
                {copyMessage(status)}
            </span>
        </div>
    );
};
