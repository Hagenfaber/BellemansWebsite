import { useCallback, useMemo, useState } from 'react';
import type { ContentModel } from '@/features/content-model/types';
import type { EditorContextValue, PageOption } from '@/features/editor/context';
import { type DocumentEditor, useConflictVersion, useDocumentEditor } from '@/features/editor/hooks';
import type { EditorLanguages, GlobalsDocument, Issue } from '@/features/editor/types';
import { globalsReducer, mergeIssues, randomId, type ValuesAction } from '@/features/editor/utils';
import { unwrap } from '@/lib/api/api-error';
import { useApiClient } from '@/lib/api/client';
import { toGlobalsDetail } from '../api/to-globals-detail';
import { useSaveGlobalsDraft } from '../api/use-save-globals-draft';
import type { GlobalsDetail } from '../types';
import { validateGlobals } from '../utils/globals-document';

type UseGlobalsEditorOptions = {
    initial: GlobalsDetail;
    model: ContentModel;
    languages: EditorLanguages;
    languageName: (code: string) => string;
    pageOptions: readonly PageOption[];
    machineTranslation: boolean;
};

export type GlobalsEditorState = {
    editor: DocumentEditor<GlobalsDocument, ValuesAction>;
    server: GlobalsDetail;
    issues: Issue[];
    context: EditorContextValue;
    load: (detail: GlobalsDetail) => void;
    /** Set while a save conflict lasts and the other version has been fetched. */
    theirs: GlobalsDetail | undefined;
};

/** The globals with undo, autosave and conflict handling; every screen edits the same document. */
export const useGlobalsEditor = (options: UseGlobalsEditorOptions): GlobalsEditorState => {
    const { initial, model, languages, languageName, pageOptions, machineTranslation } = options;
    const api = useApiClient();
    const [server, setServer] = useState(initial);
    const editor = useDocumentEditor({
        initial: { document: initial.draft, revision: initial.revision, issues: initial.issues },
        reducer: globalsReducer,
        save: useSaveGlobalsDraft(),
    });
    const { load: loadDocument, autosave, document } = editor;

    const load = useCallback(
        (detail: GlobalsDetail) => {
            setServer(detail);
            loadDocument(detail.draft, detail.revision, detail.issues);
        },
        [loadDocument],
    );

    const theirs = useConflictVersion(autosave.state.status === 'conflict', async () =>
        toGlobalsDetail(unwrap(await api.GET('/api/globals'))),
    );

    const issues = useMemo(() => {
        const client = validateGlobals(model.globals.fields, document, languages.defaultLanguage);
        const fromServer = autosave.state.error?.issues.length ? autosave.state.error.issues : autosave.state.issues;
        return mergeIssues(fromServer, client);
    }, [model, document, languages.defaultLanguage, autosave.state]);

    const context: EditorContextValue = {
        languages,
        languageName,
        dispatch: editor.dispatch,
        issues,
        pageOptions,
        machineTranslation,
        newId: randomId,
    };

    return { editor, server, issues, context, load, theirs };
};
