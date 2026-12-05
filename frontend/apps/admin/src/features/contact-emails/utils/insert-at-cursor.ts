/** A text field's value and its selection, as `selectionStart`/`selectionEnd` report it. */
export type TextSelection = {
    value: string;
    start: number;
    end: number;
};

/** The value after inserting, and where the caret goes: right after the inserted text. */
export type Insertion = {
    value: string;
    caret: number;
};

const clamp = (position: number, length: number): number => Math.min(Math.max(position, 0), length);

/** Inserts `text` at the caret, replacing the selected text when there is a selection. */
export const insertAtCursor = ({ value, start, end }: TextSelection, text: string): Insertion => {
    const from = clamp(Math.min(start, end), value.length);
    const to = clamp(Math.max(start, end), value.length);
    return { value: value.slice(0, from) + text + value.slice(to), caret: from + text.length };
};

/** `{{name}}` for the API's placeholder `name`; a name that already has its braces stays as it is. */
export const placeholderToken = (placeholder: string): string =>
    placeholder.startsWith('{{') ? placeholder : `{{${placeholder}}}`;
