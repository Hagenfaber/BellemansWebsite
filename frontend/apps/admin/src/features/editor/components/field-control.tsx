import { BooleanControl } from './boolean-control';
import { ChoiceControl } from './choice-control';
import { ColorControl } from './color-control';
import type { ControlProps } from './control-props';
import { ImageControl } from './image-control';
import { LinkControl } from './link-control';
import { LongTextControl } from './long-text-control';
import { MarkdownControl } from './markdown-control';
import { NumberControl } from './number-control';
import { TextControl } from './text-control';
import { VideoControl } from './video-control';

/** The control for a field's kind. Lists are laid out by `ListField`, not here. */
export const FieldControl = (props: ControlProps) => {
    switch (props.field.kind) {
        case 'text':
            return <TextControl {...props} />;
        case 'longText':
            return <LongTextControl {...props} />;
        case 'markdown':
            return <MarkdownControl {...props} />;
        case 'image':
            return <ImageControl {...props} />;
        case 'video':
            return <VideoControl {...props} />;
        case 'link':
            return <LinkControl {...props} />;
        case 'select':
        case 'icon':
            return <ChoiceControl {...props} />;
        case 'boolean':
            return <BooleanControl {...props} />;
        case 'color':
            return <ColorControl {...props} />;
        case 'number':
            return <NumberControl {...props} />;
        case 'list':
            return null;
        default: {
            const unknownKind: never = props.field.kind;
            throw new Error(`Unknown field kind ${String(unknownKind)}`);
        }
    }
};
