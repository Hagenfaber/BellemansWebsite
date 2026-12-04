import { cn } from '@brickhouse/ui/utils';
import { useState } from 'react';
import { PageHeader } from '@/components/layout';
import type { ContentModel, FieldDefinition } from '@/features/content-model/types';
import {
    AutosaveIndicator,
    ConflictDialog,
    GroupedFieldsForm,
    LeaveGuardDialog,
    UndoRedoButtons,
} from '@/features/editor/components';
import { EditorProvider } from '@/features/editor/context';
import { useLeaveGuard } from '@/features/editor/hooks';
import { EDITOR_TEXT, GLOBALS_VALUES_PATH, hasPendingChanges } from '@/features/editor/utils';
import type { Language } from '@/features/languages/types';
import { PreviewPane, TargetLanguageSelect } from '@/features/pages/components';
import type { PreviewDevice } from '@/features/pages/utils';
import { formatDateTime } from '@/lib/format';
import { useGlobalsEditor } from '../hooks/use-globals-editor';
import type { GlobalsDetail } from '../types';
import { diffGlobals } from '../utils/globals-document';
import { GLOBALS_SCREENS, type GlobalsScreen, screenFields } from '../utils/globals-screens';
import { GLOBALS_TEXT } from '../utils/globals-text';
import { GlobalsDiscardButton } from './globals-discard-button';
import { GlobalsPublishButton } from './globals-publish-button';
import { GlobalsVersionsDialog } from './globals-versions-dialog';

/** Only screens with something to translate offer a target language (the theme has none). */
const hasTranslatable = (fields: readonly FieldDefinition[]): boolean =>
    fields.some((field) => field.translatable || field.fields.some((item) => item.translatable));

type GlobalsEditorProps = {
    screen: GlobalsScreen;
    initial: GlobalsDetail;
    model: ContentModel;
    languages: Language[];
    pageOptions: { id: string; label: string }[];
    machineTranslation: boolean;
};

/** One screen of the globals (texts, theme or business details), with a live preview where it helps. */
export const GlobalsEditor = ({
    screen,
    initial,
    model,
    languages,
    pageOptions,
    machineTranslation,
}: GlobalsEditorProps) => {
    const defaultLanguage = languages.find((language) => language.isDefault)?.code ?? '';
    const [targetLanguage, setTargetLanguage] = useState<string>();
    const [device, setDevice] = useState<PreviewDevice>('desktop');
    const [previewLanguage, setPreviewLanguage] = useState(defaultLanguage);
    const nameOf = (code: string) => languages.find((language) => language.code === code)?.name ?? code;
    const state = useGlobalsEditor({
        initial,
        model,
        languages: { defaultLanguage, targetLanguage },
        languageName: nameOf,
        pageOptions,
        machineTranslation,
    });
    const { editor } = state;
    const guard = useLeaveGuard({
        hasPendingChanges: hasPendingChanges(editor.autosave.state),
        flush: editor.autosave.flush,
    });
    const fields = screenFields(model.globals.fields, screen);
    const languageCodes = languages.map((language) => language.code);
    const pageLabel = (id: string) => pageOptions.find((page) => page.id === id)?.label;
    const spec = GLOBALS_SCREENS[screen];
    const text = GLOBALS_TEXT.screens[screen];
    const changed = JSON.stringify(editor.document) !== JSON.stringify(state.server.published);
    const conflictChanges = state.theirs
        ? diffGlobals(model.globals.fields, state.theirs.draft, editor.document, {
              pageLabel,
              languages: languageCodes,
          })
        : [];
    const actions = { state, fields: model.globals.fields, languageCodes, pageLabel };

    return (
        <EditorProvider value={state.context}>
            <PageHeader title={text.title} description={text.intro}>
                <AutosaveIndicator state={editor.autosave.state} onRetry={editor.autosave.retry} />
                <UndoRedoButtons
                    canUndo={editor.canUndo}
                    canRedo={editor.canRedo}
                    onUndo={editor.undo}
                    onRedo={editor.redo}
                />
                <GlobalsDiscardButton state={state} changed={changed} />
                <GlobalsVersionsDialog {...actions} />
                <GlobalsPublishButton {...actions} />
            </PageHeader>
            {hasTranslatable(fields) && (
                <TargetLanguageSelect
                    options={languages
                        .filter((language) => !language.isDefault)
                        .map(({ code, name }) => ({ code, name }))}
                    value={targetLanguage}
                    onChange={setTargetLanguage}
                />
            )}
            <div className={cn('grid gap-6', spec.preview && 'xl:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]')}>
                <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
                    {fields.length === 0 ? (
                        <p className="text-sm text-muted-foreground">{GLOBALS_TEXT.empty}</p>
                    ) : (
                        <GroupedFieldsForm
                            fields={fields}
                            values={editor.document.values}
                            path={{ sectionId: null }}
                            issuePath={GLOBALS_VALUES_PATH}
                        />
                    )}
                </div>
                {spec.preview && (
                    <div className="hidden xl:block">
                        <div className="sticky top-6 h-[calc(100vh-6rem)]" aria-label={GLOBALS_TEXT.previewPage}>
                            <PreviewPane
                                path={previewLanguage === defaultLanguage ? '/' : `/${previewLanguage}`}
                                refreshKey={editor.autosave.state.revision}
                                device={device}
                                onDevice={setDevice}
                                language={previewLanguage}
                                languages={languages.map(({ code, name }) => ({ code, name }))}
                                onLanguage={setPreviewLanguage}
                            />
                        </div>
                    </div>
                )}
            </div>
            <ConflictDialog
                open={editor.autosave.state.status === 'conflict'}
                author={state.theirs?.draftUpdatedBy ?? EDITOR_TEXT.conflict.unknownAuthor}
                at={state.theirs ? formatDateTime(state.theirs.draftUpdatedAt) : ''}
                changes={conflictChanges}
                busy={state.theirs === undefined}
                onKeepMine={() => state.theirs && editor.autosave.keepMine(state.theirs.revision)}
                onTakeTheirs={() => state.theirs && state.load(state.theirs)}
            />
            <LeaveGuardDialog
                open={guard.isBlocked}
                saving={guard.isSaving}
                onStay={guard.stay}
                onLeave={guard.leave}
            />
        </EditorProvider>
    );
};
