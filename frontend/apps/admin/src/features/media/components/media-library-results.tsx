import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useMediaListQuery } from '../api/use-media-list-query';
import type { MediaItem, MediaKindFilter } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaGrid } from './media-grid';

type MediaLibraryResultsProps = {
    kind: MediaKindFilter;
    search: string;
    onOpen: (media: MediaItem) => void;
};

/** The library for the current filters: loading, failed, empty (or nothing found), or the grid. */
export const MediaLibraryResults = ({ kind, search, onOpen }: MediaLibraryResultsProps) => {
    const query = useMediaListQuery({ kind: kind === 'all' ? undefined : kind, search });
    const filtered = kind !== 'all' || search.trim() !== '';

    if (query.isPending) {
        return <LoadingBlock rows={3} />;
    }

    if (query.error) {
        return <QueryErrorMessage error={query.error} message={MEDIA_TEXT.loadFailed} onRetry={query.refetch} />;
    }

    if (query.data.length === 0) {
        return (
            <p className="rounded-xl border border-dashed border-primary/20 p-8 text-center text-sm text-muted-foreground">
                {filtered ? MEDIA_TEXT.grid.noResults : MEDIA_TEXT.grid.empty}
            </p>
        );
    }

    return (
        <div aria-busy={query.isFetching} className="transition-opacity aria-busy:opacity-70">
            <MediaGrid items={query.data} onOpen={onOpen} />
        </div>
    );
};
