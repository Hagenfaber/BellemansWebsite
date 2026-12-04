import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useMediaListQuery } from '../api/use-media-list-query';
import type { MediaItem, MediaKind } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaPickerItem } from './media-picker-item';

type MediaPickerResultsProps = {
    kind: MediaKind;
    search: string;
    selectedId: string | undefined;
    onPick: (media: MediaItem) => void;
};

/** The files of one kind that match the search, as a grid of buttons; or why there are none. */
export const MediaPickerResults = ({ kind, search, selectedId, onPick }: MediaPickerResultsProps) => {
    const query = useMediaListQuery({ kind, search });
    const text = MEDIA_TEXT.picker;

    if (query.isPending) {
        return <LoadingBlock rows={2} />;
    }

    if (query.error) {
        return <QueryErrorMessage error={query.error} message={MEDIA_TEXT.loadFailed} onRetry={query.refetch} />;
    }

    if (query.data.length === 0) {
        return (
            <p className="rounded-lg border border-dashed border-primary/20 p-6 text-center text-sm text-muted-foreground">
                {search.trim() ? MEDIA_TEXT.grid.noResults : text.empty[kind]}
            </p>
        );
    }

    return (
        <ul
            aria-label={text.gridLabel[kind]}
            aria-busy={query.isFetching}
            className="grid grid-cols-2 gap-3 transition-opacity aria-busy:opacity-70 sm:grid-cols-3 md:grid-cols-4"
        >
            {query.data.map((media) => (
                <li key={media.id} className="flex">
                    <MediaPickerItem media={media} selected={media.id === selectedId} onPick={onPick} />
                </li>
            ))}
        </ul>
    );
};
