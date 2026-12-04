import { type DocumentEditor, useConflictVersion } from '@/features/editor/hooks';
import type { PageDocument } from '@/features/editor/types';
import type { PageAction } from '@/features/editor/utils';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { toPageDetail } from '../api/to-page-detail';
import type { PageDetail } from '../types';

type UsePageConflictReturn = {
    /** The other version, once fetched; set while the conflict lasts. */
    theirs: PageDetail | undefined;
    busy: boolean;
    keepMine: () => void;
    takeTheirs: () => void;
};

/**
 * Someone else saved first: fetch their version so the user can compare and choose. Keeping mine
 * saves on top of their revision; taking theirs replaces the document (and clears undo).
 */
export const usePageConflict = (
    pageId: string,
    editor: DocumentEditor<PageDocument, PageAction>,
    onLoaded: (detail: PageDetail) => void,
): UsePageConflictReturn => {
    const api = useApiClient();
    const conflicted = editor.autosave.state.status === 'conflict';
    const theirs = useConflictVersion(conflicted, async () =>
        toPageDetail(unwrap(await api.GET('/api/pages/{id}', { params: { path: { id: pageId } } }))),
    );

    return {
        theirs,
        busy: conflicted && theirs === undefined,
        keepMine: () => theirs && editor.autosave.keepMine(theirs.revision),
        takeTheirs: () => theirs && onLoaded(theirs),
    };
};
