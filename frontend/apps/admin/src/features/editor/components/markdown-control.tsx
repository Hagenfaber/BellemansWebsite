import { EditorContent } from '@tiptap/react';
import { useState } from 'react';
import { useMarkdownEditor } from '../hooks/use-markdown-editor';
import type { ControlProps } from './control-props';
import { LinkUrlForm } from './link-url-form';
import { RichTextToolbar } from './rich-text-toolbar';

/** Rich text that feels like a word processor and is stored as Markdown. */
export const MarkdownControl = ({ id, value, onChange, invalid, describedBy }: ControlProps) => {
    const [editingLink, setEditingLink] = useState(false);
    const editor = useMarkdownEditor({
        value: typeof value === 'string' ? value : '',
        onChange,
        attributes: {
            id,
            role: 'textbox',
            'aria-multiline': 'true',
            'aria-labelledby': `${id}-label`,
            'aria-describedby': describedBy ?? '',
            'aria-invalid': String(invalid),
        },
    });

    if (!editor) {
        return null;
    }

    const closeLink = () => {
        setEditingLink(false);
        editor.commands.focus();
    };

    return (
        <div className="overflow-hidden rounded-md border border-input bg-card shadow-sm focus-within:ring-2 focus-within:ring-ring aria-invalid:border-destructive">
            <RichTextToolbar editor={editor} onLink={() => setEditingLink(true)} />
            {editingLink && (
                <LinkUrlForm
                    initialUrl={String(editor.getAttributes('link').href ?? '')}
                    onApply={(url) => {
                        editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
                        setEditingLink(false);
                    }}
                    onRemove={() => {
                        editor.chain().focus().extendMarkRange('link').unsetLink().run();
                        setEditingLink(false);
                    }}
                    onCancel={closeLink}
                />
            )}
            <EditorContent editor={editor} />
        </div>
    );
};
