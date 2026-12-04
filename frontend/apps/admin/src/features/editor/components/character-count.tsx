import { cn } from '@brickhouse/ui/utils';
import { EDITOR_TEXT } from '../utils/editor-text';

type CharacterCountProps = {
    id: string;
    length: number;
    limit: number;
};

/** "42 / 500", red once the limit is passed. */
export const CharacterCount = ({ id, length, limit }: CharacterCountProps) => (
    <span
        id={id}
        className={cn(
            'text-xs tabular-nums',
            length > limit ? 'font-medium text-destructive' : 'text-muted-foreground',
        )}
    >
        {EDITOR_TEXT.fields.characterCount(length, limit)}
    </span>
);
