import { Badge } from '@brickhouse/ui/ui/badge';
import { useEditorContext } from '../context/editor-context';
import type { DocumentChange } from '../utils/document-change';
import { EDITOR_TEXT } from '../utils/editor-text';
import { WordDiff } from './word-diff';

type ChangeListProps = {
    changes: readonly DocumentChange[];
    /** Cap the list, e.g. in a dialog; the rest is summarised. */
    limit?: number;
};

/** A readable diff: per section or setting, which field changed in which language, word by word. */
export const ChangeList = ({ changes, limit }: ChangeListProps) => {
    const { languageName } = useEditorContext();
    if (changes.length === 0) {
        return <p className="text-sm text-muted-foreground">{EDITOR_TEXT.diff.none}</p>;
    }

    const shown = limit === undefined ? changes : changes.slice(0, limit);
    const hidden = changes.length - shown.length;

    return (
        <ul className="grid gap-2">
            {shown.map((change, index) => (
                <li
                    key={`${change.scope}-${change.label}-${change.language ?? ''}-${index}`}
                    className="rounded-md border border-primary/10 bg-card p-2.5"
                >
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-primary">{change.scope}</span>
                        {change.label && <span className="text-muted-foreground">{change.label}</span>}
                        {change.language && <Badge variant="muted">{languageName(change.language)}</Badge>}
                    </div>
                    <WordDiff before={change.before} after={change.after} />
                </li>
            ))}
            {hidden > 0 && <li className="text-sm text-muted-foreground">+ {hidden}</li>}
        </ul>
    );
};
