import { ConflictDialog } from '@/features/editor/components';
import type { DocumentEditor } from '@/features/editor/hooks';
import type { PageDocument } from '@/features/editor/types';
import { EDITOR_TEXT, type PageAction } from '@/features/editor/utils';
import { formatDateTime } from '@/lib/format';
import { usePageConflict } from '../hooks/use-page-conflict';
import type { BuilderSession, PageDetail } from '../types';
import { diffPages } from '../utils/page-diff';

type PageConflictDialogProps = {
    session: BuilderSession;
    editor: DocumentEditor<PageDocument, PageAction>;
    onLoaded: (detail: PageDetail) => void;
};

/** A 409 on save: shows who saved and how their version differs, and lets the user choose. */
export const PageConflictDialog = ({ session, editor, onLoaded }: PageConflictDialogProps) => {
    const conflict = usePageConflict(session.server.id, editor, onLoaded);
    const theirs = conflict.theirs;
    const changes = theirs
        ? diffPages(theirs.draft, editor.document, session.model, {
              pageLabel: session.pageLabel,
              languages: session.languageCodes,
          })
        : [];

    return (
        <ConflictDialog
            open={editor.autosave.state.status === 'conflict'}
            author={theirs?.draftUpdatedBy ?? EDITOR_TEXT.conflict.unknownAuthor}
            at={theirs ? formatDateTime(theirs.draftUpdatedAt) : ''}
            changes={changes}
            busy={conflict.busy}
            onKeepMine={conflict.keepMine}
            onTakeTheirs={conflict.takeTheirs}
        />
    );
};
