import { diffWords } from 'diff';
import { EDITOR_TEXT } from '../utils/editor-text';

type WordDiffProps = {
    before: string;
    after: string;
};

/** A text change at word level: removed words struck through in red, added words underlined in green. */
export const WordDiff = ({ before, after }: WordDiffProps) => (
    <p className="whitespace-pre-wrap break-words text-sm">
        {diffWords(before, after).map((part, index) => {
            const key = `${index}-${part.value.length}`;
            if (part.removed) {
                return (
                    <del key={key} className="bg-destructive/10 text-destructive line-through">
                        <span className="sr-only">{EDITOR_TEXT.diff.removed}: </span>
                        {part.value}
                    </del>
                );
            }

            if (part.added) {
                return (
                    <ins key={key} className="bg-accent/40 text-primary underline decoration-accent">
                        <span className="sr-only">{EDITOR_TEXT.diff.added}: </span>
                        {part.value}
                    </ins>
                );
            }

            return <span key={key}>{part.value}</span>;
        })}
    </p>
);
