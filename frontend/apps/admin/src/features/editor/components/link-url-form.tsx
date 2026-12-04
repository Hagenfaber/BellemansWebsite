import { Button } from '@brickhouse/ui/ui/button';
import { Input } from '@brickhouse/ui/ui/input';
import { useId, useState } from 'react';
import { LINK_URL_PATTERN } from '@/features/content-model/utils';
import { APP_TEXT } from '@/lib/ui-text';
import { EDITOR_TEXT } from '../utils/editor-text';

type LinkUrlFormProps = {
    initialUrl: string;
    onApply: (url: string) => void;
    onRemove: () => void;
    onCancel: () => void;
};

/** The web address of a link in rich text: https, mailto or tel. Empty removes the link. */
export const LinkUrlForm = ({ initialUrl, onApply, onRemove, onCancel }: LinkUrlFormProps) => {
    const [url, setUrl] = useState(initialUrl);
    const id = useId();
    const trimmed = url.trim();
    const invalid = trimmed !== '' && !LINK_URL_PATTERN.test(trimmed);

    const submit = () => {
        if (invalid) {
            return;
        }

        if (trimmed === '') {
            onRemove();
            return;
        }

        onApply(trimmed);
    };

    return (
        <div className="flex flex-wrap items-center gap-2 border-b border-input bg-background/60 p-2">
            <label htmlFor={id} className="sr-only">
                {EDITOR_TEXT.richText.linkPrompt}
            </label>
            <Input
                id={id}
                autoFocus
                value={url}
                placeholder={EDITOR_TEXT.link.urlPlaceholder}
                aria-invalid={invalid}
                onChange={(event) => setUrl(event.target.value)}
                onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                        event.preventDefault();
                        submit();
                    }

                    if (event.key === 'Escape') {
                        onCancel();
                    }
                }}
                className="h-8 min-w-56 flex-1 bg-card"
            />
            <Button type="button" size="sm" onClick={submit} disabled={invalid}>
                {EDITOR_TEXT.richText.link}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
                {APP_TEXT.common.cancel}
            </Button>
            {invalid && <p className="w-full text-xs text-destructive">{EDITOR_TEXT.issues.invalidUrl}</p>}
        </div>
    );
};
