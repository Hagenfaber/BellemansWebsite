import { Button } from '@brickhouse/ui/ui/button';
import { useId } from 'react';
import { CONTACT_EMAILS_TEXT } from '../utils/contact-emails-text';
import { placeholderToken } from '../utils/insert-at-cursor';

type PlaceholderChipsProps = {
    placeholders: readonly string[];
    onInsert: (token: string) => void;
};

/**
 * One button per placeholder the API knows. A mouse-down keeps the focus (and so the caret) in the field
 * the user is typing in; the click inserts the placeholder there.
 */
export const PlaceholderChips = ({ placeholders, onInsert }: PlaceholderChipsProps) => {
    const id = useId();
    const text = CONTACT_EMAILS_TEXT.editor;

    return (
        <div role="group" aria-labelledby={`${id}-label`} aria-describedby={`${id}-hint`} className="grid gap-1.5">
            <p id={`${id}-label`} className="text-sm font-medium">
                {text.placeholders}
            </p>
            <p id={`${id}-hint`} className="text-xs text-muted-foreground">
                {text.placeholdersHint}
            </p>
            <div className="flex flex-wrap gap-1.5">
                {placeholders.map((placeholder) => {
                    const token = placeholderToken(placeholder);
                    return (
                        <Button
                            key={placeholder}
                            type="button"
                            variant="outline"
                            size="sm"
                            aria-label={text.insert(token)}
                            className="h-7 rounded-full px-2.5 font-mono text-xs"
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => onInsert(token)}
                        >
                            {token}
                        </Button>
                    );
                })}
            </div>
        </div>
    );
};
