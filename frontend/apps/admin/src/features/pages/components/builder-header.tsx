import { Badge } from '@brickhouse/ui/ui/badge';
import { Button } from '@brickhouse/ui/ui/button';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { AutosaveIndicator, UndoRedoButtons } from '@/features/editor/components';
import type { DocumentEditor } from '@/features/editor/hooks';
import type { PageDocument } from '@/features/editor/types';
import type { PageAction } from '@/features/editor/utils';
import type { BuilderSession } from '../types';
import { localStatus, statusVariant } from '../utils/page-status';
import { pageTitle } from '../utils/page-title';
import { PAGES_TEXT } from '../utils/pages-text';
import { DiscardDraftButton } from './discard-draft-button';
import { PublishDialog } from './publish-dialog';
import { ScheduleDialog } from './schedule-dialog';
import { TargetLanguageSelect } from './target-language-select';

type BuilderHeaderProps = {
    session: BuilderSession;
    editor: DocumentEditor<PageDocument, PageAction>;
    defaultLanguage: string;
    targetOptions: { code: string; name: string }[];
    targetLanguage: string | undefined;
    onTargetLanguage: (code: string | undefined) => void;
    previewOpen: boolean;
    onTogglePreview: () => void;
};

/** The builder's bar: which page, its status, saving, undo, the target language and the publish actions. */
export const BuilderHeader = (props: BuilderHeaderProps) => {
    const { session, editor, defaultLanguage, previewOpen, onTogglePreview } = props;
    const status = localStatus(editor.document, session.server.published);
    const title = pageTitle({ isHome: session.server.isHome, localized: editor.document.localized }, defaultLanguage);
    const text = PAGES_TEXT.builder;

    return (
        <header className="sticky top-0 z-20 -mx-1 grid gap-2 rounded-xl border border-border bg-card/95 p-3 shadow-sm backdrop-blur">
            <div className="flex flex-wrap items-center gap-3">
                <Button asChild variant="ghost" size="icon" className="size-8">
                    {session.isPost ? (
                        <Link
                            to="/blog"
                            search={session.blogId ? { blog: session.blogId } : {}}
                            aria-label={text.backToBlog}
                            title={text.backToBlog}
                        >
                            <ArrowLeft aria-hidden="true" />
                        </Link>
                    ) : (
                        <Link to="/pages" aria-label={text.back} title={text.back}>
                            <ArrowLeft aria-hidden="true" />
                        </Link>
                    )}
                </Button>
                <h1 className="text-xl font-semibold text-primary">{title}</h1>
                <Badge variant={statusVariant(status)}>{PAGES_TEXT.status[status]}</Badge>
                <AutosaveIndicator state={editor.autosave.state} onRetry={editor.autosave.retry} />
                <div className="ml-auto flex flex-wrap items-center gap-2">
                    <UndoRedoButtons
                        canUndo={editor.canUndo}
                        canRedo={editor.canRedo}
                        onUndo={editor.undo}
                        onRedo={editor.redo}
                    />
                    <DiscardDraftButton session={session} />
                    <ScheduleDialog session={session} />
                    <PublishDialog session={session} />
                </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
                <TargetLanguageSelect
                    options={props.targetOptions}
                    value={props.targetLanguage}
                    onChange={props.onTargetLanguage}
                />
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onTogglePreview}
                    aria-pressed={previewOpen}
                    className="hidden xl:inline-flex"
                >
                    {previewOpen ? <PanelRightClose aria-hidden="true" /> : <PanelRightOpen aria-hidden="true" />}
                    {previewOpen ? text.previewHide : text.previewShow}
                </Button>
            </div>
        </header>
    );
};
