import { Tabs, TabsContent, TabsList, TabsTrigger } from '@brickhouse/ui/ui/tabs';
import type { DocumentEditor } from '@/features/editor/hooks';
import type { PageDocument } from '@/features/editor/types';
import type { PageAction } from '@/features/editor/utils';
import type { BuilderSession, PageDetail } from '../types';
import type { BuilderTab } from '../utils/builder-search';
import { PAGES_TEXT } from '../utils/pages-text';
import { SectionsPanel } from './sections-panel';
import { SeoPanel } from './seo-panel';
import { VersionsPanel } from './versions-panel';

type BuilderTabsProps = {
    session: BuilderSession;
    editor: DocumentEditor<PageDocument, PageAction>;
    tab: BuilderTab;
    onTab: (tab: BuilderTab) => void;
    expanded: ReadonlySet<string>;
    onExpandedChange: (sectionId: string, open: boolean) => void;
    onLoaded: (detail: PageDetail) => void;
};

/** Sections, SEO and settings, and versions: the builder's three panels. */
export const BuilderTabs = ({
    session,
    editor,
    tab,
    onTab,
    expanded,
    onExpandedChange,
    onLoaded,
}: BuilderTabsProps) => {
    const text = PAGES_TEXT.builder.tabs;

    return (
        <Tabs value={tab} onValueChange={(value) => onTab(value as BuilderTab)}>
            <TabsList>
                <TabsTrigger value="sections">{text.sections}</TabsTrigger>
                <TabsTrigger value="seo">{text.seo}</TabsTrigger>
                <TabsTrigger value="versions">{text.versions}</TabsTrigger>
            </TabsList>
            <TabsContent value="sections">
                <SectionsPanel
                    document={editor.document}
                    model={session.model}
                    dispatch={editor.dispatch}
                    undo={editor.undo}
                    expanded={expanded}
                    onExpandedChange={onExpandedChange}
                />
            </TabsContent>
            <TabsContent value="seo">
                <SeoPanel
                    document={editor.document}
                    model={session.model}
                    isHome={session.server.isHome}
                    languageCodes={session.languageCodes}
                    pagePathOf={session.pagePathOf}
                    ownPath={session.ownPath}
                    article={
                        session.isPost
                            ? {
                                  blogId: session.blogId,
                                  blogLabel: session.blogId ? session.pageLabel(session.blogId) : undefined,
                              }
                            : undefined
                    }
                    dispatch={editor.dispatch}
                />
            </TabsContent>
            <TabsContent value="versions">
                <VersionsPanel
                    pageId={session.server.id}
                    document={editor.document}
                    model={session.model}
                    languageCodes={session.languageCodes}
                    pageLabel={session.pageLabel}
                    beforeRestore={session.flush}
                    onRestored={onLoaded}
                />
            </TabsContent>
        </Tabs>
    );
};
