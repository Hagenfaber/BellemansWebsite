import { createContext, type PropsWithChildren, use } from 'react';
import type { EditorLanguages, Issue } from '../types';
import type { IdFactory } from '../utils/field-defaults';
import type { ValuesAction } from '../utils/values-reducer';

export type PageOption = { id: string; label: string };

export type EditorContextValue = {
    languages: EditorLanguages;
    /** A language's own name, e.g. "Nederlands"; its code when unknown. */
    languageName: (code: string) => string;
    /** Applies an edit; edits with the same `coalesceKey` in quick succession are one undo step. */
    dispatch: (action: ValuesAction, coalesceKey?: string) => void;
    /** Server and client findings, matched to fields by path. */
    issues: readonly Issue[];
    /** The site's pages, for link pickers. */
    pageOptions: readonly PageOption[];
    machineTranslation: boolean;
    newId: IdFactory;
};

const EditorContext = createContext<EditorContextValue | null>(null);

type EditorProviderProps = PropsWithChildren<{ value: EditorContextValue }>;

/** What every field editor below needs: languages, the dispatcher, findings, pages and translation. */
export const EditorProvider = ({ value, children }: EditorProviderProps) => (
    <EditorContext value={value}>{children}</EditorContext>
);

export const useEditorContext = (): EditorContextValue => {
    const context = use(EditorContext);
    if (!context) {
        throw new Error('useEditorContext must be used inside EditorProvider');
    }

    return context;
};
