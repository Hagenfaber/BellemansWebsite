import { useCallback, useMemo, useState } from 'react';
import type { ContentModel } from '@/features/content-model/types';
import type { EditorContextValue, PageOption } from '@/features/editor/context';
import { type DocumentEditor, useDocumentEditor } from '@/features/editor/hooks';
import type { EditorLanguages, PageDocument } from '@/features/editor/types';
import { mergeIssues, type PageAction, pageReducer, randomId } from '@/features/editor/utils';
import { useSavePageDraft } from '../api/use-save-page-draft';
import type { BuilderSession, PageDetail, PageSummary } from '../types';
import { pagePath } from '../utils/page-paths';
import { pageTitle } from '../utils/page-title';
import { validatePage } from '../utils/page-validation';
import { isPost, pathInLanguage, postPath, slugNeighbours } from '../utils/posts';
import type { PagePathLookup } from '../utils/seo-paper';

type UsePageBuilderOptions = {
    initial: PageDetail;
    model: ContentModel;
    languages: EditorLanguages;
    languageCodes: readonly string[];
    languageName: (code: string) => string;
    pages: readonly PageSummary[];
    machineTranslation: boolean;
};

type UsePageBuilderReturn = {
    editor: DocumentEditor<PageDocument, PageAction>;
    session: BuilderSession;
    context: EditorContextValue;
    load: (detail: PageDetail) => void;
};

/** The builder's state: the document with undo and autosave, the server's answer, findings and context. */
export const usePageBuilder = (options: UsePageBuilderOptions): UsePageBuilderReturn => {
    const { initial, model, languages, languageCodes, languageName, pages, machineTranslation } = options;
    const [server, setServer] = useState(initial);
    const save = useSavePageDraft(initial.id);
    const editor = useDocumentEditor({
        initial: { document: initial.draft, revision: initial.revision, issues: initial.issues },
        reducer: pageReducer,
        save,
    });
    const { load: loadDocument, autosave, document } = editor;

    const load = useCallback(
        (detail: PageDetail) => {
            setServer(detail);
            loadDocument(detail.draft, detail.revision, detail.issues);
        },
        [loadDocument],
    );

    const pageOptions = useMemo<PageOption[]>(
        () => pages.map((page) => ({ id: page.id, label: pageTitle(page, languages.defaultLanguage) })),
        [pages, languages.defaultLanguage],
    );
    const pageLabel = useCallback((id: string) => pageOptions.find((page) => page.id === id)?.label, [pageOptions]);
    const pagePathOf = useCallback<PagePathLookup>(
        (id, language) => pathInLanguage(pages, id, language, languages.defaultLanguage),
        [pages, languages.defaultLanguage],
    );
    const post = isPost(server);
    const blogId = post ? (server.parentId ?? undefined) : undefined;
    const ownPath = (slug: string, language: string): string => {
        if (!post) {
            return pagePath(slug, language, languages.defaultLanguage);
        }

        return postPath((blogId && pagePathOf(blogId, language)) || '/…', slug);
    };
    const neighbours = useMemo(
        () => slugNeighbours(pages, { id: server.id, kind: server.kind, parentId: server.parentId }),
        [pages, server.id, server.kind, server.parentId],
    );

    const issues = useMemo(() => {
        const client = validatePage(document, {
            model,
            defaultLanguage: languages.defaultLanguage,
            isHome: server.isHome,
            isPost: post,
            languageCodes,
            takenSlugs: (language) => neighbours.map((page) => page.localized[language]?.slug ?? ''),
        });
        const fromServer = autosave.state.error?.issues.length ? autosave.state.error.issues : autosave.state.issues;
        return mergeIssues(fromServer, client);
    }, [document, model, languages.defaultLanguage, server, post, languageCodes, neighbours, autosave.state]);

    const session: BuilderSession = {
        server,
        document,
        model,
        issues,
        languageCodes,
        pageLabel,
        pagePathOf,
        isPost: post,
        blogId,
        ownPath,
        flush: autosave.flush,
        load,
    };

    const context: EditorContextValue = {
        languages,
        languageName,
        dispatch: editor.dispatch,
        issues,
        pageOptions,
        machineTranslation,
        newId: randomId,
    };

    return { editor, session, context, load };
};
