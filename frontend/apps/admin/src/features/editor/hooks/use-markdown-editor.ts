import { Markdown } from '@tiptap/markdown';
import { type Editor, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useRef } from 'react';

type UseMarkdownEditorOptions = {
    value: string;
    onChange: (markdown: string) => void;
    /** Attributes for the editable element: labelling, description, invalid state. */
    attributes: Record<string, string>;
};

/**
 * What the toolbar offers, and nothing the website cannot render as CommonMark: paragraphs, bold,
 * italic, links, lists and two heading levels. Underline and strikethrough are not Markdown.
 */
const EXTENSIONS = [
    StarterKit.configure({
        heading: { levels: [2, 3] },
        blockquote: false,
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        underline: false,
        link: { openOnClick: false, autolink: true, protocols: ['mailto', 'tel'] },
    }),
    Markdown,
];

/**
 * A WYSIWYG editor that reads and writes Markdown. Only the user's own edits call `onChange`; a value
 * that changes from outside (undo, a translation, another version) is loaded without echoing back.
 */
export const useMarkdownEditor = ({ value, onChange, attributes }: UseMarkdownEditorOptions): Editor | null => {
    const emitted = useRef(value);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;

    const editor = useEditor({
        extensions: EXTENSIONS,
        content: value,
        contentType: 'markdown',
        editorProps: { attributes: { ...attributes, class: 'rich-text-editor' } },
        onUpdate: ({ editor: current }) => {
            const markdown = current.getMarkdown();
            emitted.current = markdown;
            onChangeRef.current(markdown);
        },
    });

    useEffect(() => {
        if (!editor || value === emitted.current) {
            return;
        }

        emitted.current = value;
        editor.commands.setContent(value, { contentType: 'markdown', emitUpdate: false });
    }, [editor, value]);

    return editor;
};
