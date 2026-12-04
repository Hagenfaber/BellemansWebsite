import { cn } from '@brickhouse/ui/utils';
import type { ContentModel } from '@/features/content-model/types';
import { LeaveGuardDialog } from '@/features/editor/components';
import { EditorProvider } from '@/features/editor/context';
import { useLeaveGuard } from '@/features/editor/hooks';
import { hasPendingChanges } from '@/features/editor/utils';
import type { Language } from '@/features/languages/types';
import { useBuilderView } from '../hooks/use-builder-view';
import { usePageBuilder } from '../hooks/use-page-builder';
import type { PageDetail, PageSummary } from '../types';
import type { BuilderSearch } from '../utils/builder-search';
import { pagePath } from '../utils/page-paths';
import { BuilderHeader } from './builder-header';
import { BuilderTabs } from './builder-tabs';
import { PageConflictDialog } from './page-conflict-dialog';
import { PreviewPane } from './preview-pane';

type PageBuilderProps = {
    initial: PageDetail;
    model: ContentModel;
    languages: Language[];
    pages: PageSummary[];
    machineTranslation: boolean;
    search: BuilderSearch;
    onSearchChange: (next: Partial<BuilderSearch>) => void;
};

/** The page builder: sections, SEO and versions on the left, the live preview on the right. */
export const PageBuilder = ({
    initial,
    model,
    languages,
    pages,
    machineTranslation,
    search,
    onSearchChange,
}: PageBuilderProps) => {
    const defaultLanguage = languages.find((language) => language.isDefault)?.code ?? '';
    const targetOptions = languages.filter((language) => !language.isDefault).map(({ code, name }) => ({ code, name }));
    const targetLanguage = targetOptions.some((option) => option.code === search.lang) ? search.lang : undefined;
    const nameOf = (code: string) => languages.find((language) => language.code === code)?.name ?? code;
    const builder = usePageBuilder({
        initial,
        model,
        languages: { defaultLanguage, targetLanguage },
        languageCodes: languages.map((language) => language.code),
        languageName: nameOf,
        pages,
        machineTranslation,
    });
    const { editor, session, load } = builder;
    const view = useBuilderView({ search, onSearchChange, initialPreviewLanguage: targetLanguage ?? defaultLanguage });
    const guard = useLeaveGuard({
        hasPendingChanges: hasPendingChanges(editor.autosave.state),
        flush: editor.autosave.flush,
    });
    const previewSlug =
        (editor.document.localized[view.previewLanguage] ?? editor.document.localized[defaultLanguage])?.slug ?? '';

    return (
        <EditorProvider value={builder.context}>
            <div className="grid gap-4">
                <BuilderHeader
                    session={session}
                    editor={editor}
                    defaultLanguage={defaultLanguage}
                    targetOptions={targetOptions}
                    targetLanguage={targetLanguage}
                    onTargetLanguage={(lang) => onSearchChange({ lang })}
                    previewOpen={view.previewOpen}
                    onTogglePreview={view.togglePreview}
                />
                <div className={cn('grid gap-6', view.previewOpen && 'xl:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]')}>
                    <BuilderTabs
                        session={session}
                        editor={editor}
                        tab={view.tab}
                        onTab={view.setTab}
                        expanded={view.expanded}
                        onExpandedChange={view.setSectionExpanded}
                        onLoaded={load}
                    />
                    {view.previewOpen && (
                        <div className="hidden xl:block">
                            <div className="sticky top-28 h-[calc(100vh-8rem)]">
                                <PreviewPane
                                    path={pagePath(previewSlug, view.previewLanguage, defaultLanguage)}
                                    refreshKey={editor.autosave.state.revision}
                                    device={view.device}
                                    onDevice={(device) => onSearchChange({ device })}
                                    language={view.previewLanguage}
                                    languages={languages.map(({ code, name }) => ({ code, name }))}
                                    onLanguage={view.setPreviewLanguage}
                                    focusSectionId={view.focusedSection}
                                    onSelect={view.select}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <PageConflictDialog session={session} editor={editor} onLoaded={load} />
            <LeaveGuardDialog
                open={guard.isBlocked}
                saving={guard.isSaving}
                onStay={guard.stay}
                onLeave={guard.leave}
            />
        </EditorProvider>
    );
};
