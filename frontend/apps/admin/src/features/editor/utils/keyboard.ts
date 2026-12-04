import type { KeyboardEvent } from 'react';

/** Ctrl+Enter (Cmd+Enter on a Mac) submits the field's form, where a plain Enter starts a new line. */
export const submitOnModifierEnter = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (event.key !== 'Enter' || !(event.ctrlKey || event.metaKey)) {
        return;
    }

    event.preventDefault();
    event.currentTarget.form?.requestSubmit();
};
