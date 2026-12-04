import { cn } from '@brickhouse/ui/utils';
import { useState } from 'react';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import type { ContentModel } from '@/features/content-model/types';
import { ChangeList } from '@/features/editor/components';
import type { PageDocument } from '@/features/editor/types';
import type { PageLabelLookup } from '@/features/editor/utils';
import { formatDateTime } from '@/lib/format';
import { usePageVersionQuery } from '../api/use-page-version-query';
import { usePageVersionsQuery } from '../api/use-page-versions-query';
import type { PageDetail } from '../types';
import { diffPages } from '../utils/page-diff';
import { PAGES_TEXT } from '../utils/pages-text';
import { RestoreVersionButton } from './restore-version-button';

type VersionsPanelProps = {
    pageId: string;
    document: PageDocument;
    model: ContentModel;
    languageCodes: readonly string[];
    pageLabel: PageLabelLookup;
    beforeRestore: () => Promise<boolean>;
    onRestored: (detail: PageDetail) => void;
};

/** Every published version; pick one to see what restoring it would change, field by field. */
export const VersionsPanel = ({
    pageId,
    document,
    model,
    languageCodes,
    pageLabel,
    beforeRestore,
    onRestored,
}: VersionsPanelProps) => {
    const versions = usePageVersionsQuery(pageId);
    const [selected, setSelected] = useState<number>();
    const version = usePageVersionQuery(pageId, selected);
    const text = PAGES_TEXT.versions;
    const changes = version.data
        ? diffPages(document, version.data, model, { pageLabel, languages: languageCodes })
        : [];

    if (versions.error) {
        return (
            <QueryErrorMessage
                error={versions.error}
                message={text.loadFailed}
                onRetry={() => void versions.refetch()}
            />
        );
    }

    if (!versions.data) {
        return <LoadingBlock rows={3} />;
    }

    return (
        <div className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
            <div className="grid content-start gap-2">
                <p className="text-sm text-muted-foreground">{text.intro}</p>
                {versions.data.length === 0 && <p className="text-sm">{text.empty}</p>}
                <ul className="grid gap-1">
                    {versions.data.map((entry) => (
                        <li key={entry.number}>
                            <button
                                type="button"
                                aria-pressed={selected === entry.number}
                                onClick={() => setSelected(entry.number)}
                                className={cn(
                                    'grid w-full gap-0.5 rounded-md border px-3 py-2 text-left text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                    selected === entry.number
                                        ? 'border-primary bg-primary/5'
                                        : 'border-border hover:bg-muted',
                                )}
                            >
                                <span className="font-medium text-primary">{text.version(entry.number)}</span>
                                <span className="text-xs text-muted-foreground">
                                    {text.publishedBy(formatDateTime(entry.publishedAt), entry.publishedBy)}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>
            {selected !== undefined && (
                <section aria-labelledby="version-diff" className="grid content-start gap-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 id="version-diff" className="font-semibold text-primary">
                            {text.compare}
                        </h3>
                        <RestoreVersionButton
                            pageId={pageId}
                            number={selected}
                            beforeRestore={beforeRestore}
                            onRestored={onRestored}
                        />
                    </div>
                    {version.isPending ? <LoadingBlock rows={3} /> : <ChangeList changes={changes} />}
                </section>
            )}
        </div>
    );
};
