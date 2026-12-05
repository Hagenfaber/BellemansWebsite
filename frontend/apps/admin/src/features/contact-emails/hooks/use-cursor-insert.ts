import { type RefObject, useLayoutEffect, useRef } from 'react';
import type { TemplateField } from '../types';
import { insertAtCursor } from '../utils/insert-at-cursor';

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

export type CursorInsert = {
    subjectRef: RefObject<HTMLInputElement | null>;
    htmlRef: RefObject<HTMLTextAreaElement | null>;
    /** Remembers which field the chips insert into: the one focused last (the html at first). */
    track: (field: TemplateField) => void;
    insert: (text: string) => void;
};

/**
 * Inserts text (a placeholder) at the caret of the subject or html field the user was in last, then puts
 * the caret right after it, so clicking a chip feels like typing it.
 */
export const useCursorInsert = (onChange: (field: TemplateField, value: string) => void): CursorInsert => {
    const subjectRef = useRef<HTMLInputElement>(null);
    const htmlRef = useRef<HTMLTextAreaElement>(null);
    const lastField = useRef<TemplateField>('html');
    const pendingCaret = useRef<{ field: TemplateField; caret: number }>(null);

    const elementOf = (field: TemplateField): FieldElement | null =>
        field === 'subject' ? subjectRef.current : htmlRef.current;

    useLayoutEffect(() => {
        const pending = pendingCaret.current;
        const element = pending && elementOf(pending.field);
        if (!pending || !element) {
            return;
        }

        pendingCaret.current = null;
        element.focus();
        element.setSelectionRange(pending.caret, pending.caret);
    });

    const insert = (text: string) => {
        const field = lastField.current;
        const element = elementOf(field);
        if (!element) {
            return;
        }

        const { value } = element;
        const next = insertAtCursor(
            { value, start: element.selectionStart ?? value.length, end: element.selectionEnd ?? value.length },
            text,
        );
        pendingCaret.current = { field, caret: next.caret };
        onChange(field, next.value);
    };

    return {
        subjectRef,
        htmlRef,
        track: (field) => {
            lastField.current = field;
        },
        insert,
    };
};
