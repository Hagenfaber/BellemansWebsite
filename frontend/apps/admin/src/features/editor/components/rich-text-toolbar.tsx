import { type Editor, useEditorState } from '@tiptap/react';
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Redo2, Undo2 } from 'lucide-react';
import { EDITOR_TEXT } from '../utils/editor-text';
import { ToolbarButton as Tool } from './toolbar-button';

type RichTextToolbarProps = {
    editor: Editor;
    onLink: () => void;
};

/** Word-like buttons; each shows whether it applies at the cursor. */
export const RichTextToolbar = ({ editor, onLink }: RichTextToolbarProps) => {
    const state = useEditorState({
        editor,
        selector: ({ editor: current }) => ({
            bold: current.isActive('bold'),
            italic: current.isActive('italic'),
            h2: current.isActive('heading', { level: 2 }),
            h3: current.isActive('heading', { level: 3 }),
            bullet: current.isActive('bulletList'),
            ordered: current.isActive('orderedList'),
            link: current.isActive('link'),
            canUndo: current.can().undo(),
            canRedo: current.can().redo(),
        }),
    });
    const text = EDITOR_TEXT.richText;
    const chain = () => editor.chain().focus();

    return (
        <div role="toolbar" aria-label={text.toolbar} className="flex flex-wrap gap-0.5 border-b border-input p-1">
            <Tool label={text.bold} active={state.bold} onClick={() => chain().toggleBold().run()}>
                <Bold aria-hidden="true" />
            </Tool>
            <Tool label={text.italic} active={state.italic} onClick={() => chain().toggleItalic().run()}>
                <Italic aria-hidden="true" />
            </Tool>
            <Tool label={text.heading2} active={state.h2} onClick={() => chain().toggleHeading({ level: 2 }).run()}>
                <Heading2 aria-hidden="true" />
            </Tool>
            <Tool label={text.heading3} active={state.h3} onClick={() => chain().toggleHeading({ level: 3 }).run()}>
                <Heading3 aria-hidden="true" />
            </Tool>
            <Tool label={text.bulletList} active={state.bullet} onClick={() => chain().toggleBulletList().run()}>
                <List aria-hidden="true" />
            </Tool>
            <Tool label={text.orderedList} active={state.ordered} onClick={() => chain().toggleOrderedList().run()}>
                <ListOrdered aria-hidden="true" />
            </Tool>
            <Tool label={text.link} active={state.link} onClick={onLink}>
                <Link2 aria-hidden="true" />
            </Tool>
            <span className="mx-1 w-px self-stretch bg-input" aria-hidden="true" />
            <Tool label={text.undo} disabled={!state.canUndo} onClick={() => chain().undo().run()}>
                <Undo2 aria-hidden="true" />
            </Tool>
            <Tool label={text.redo} disabled={!state.canRedo} onClick={() => chain().redo().run()}>
                <Redo2 aria-hidden="true" />
            </Tool>
        </div>
    );
};
