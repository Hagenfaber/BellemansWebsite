import { SheetHeader, SheetTitle } from '@brickhouse/ui/ui/sheet';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useMediaDetailQuery } from '../api/use-media-detail-query';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaDetailPanel } from './media-detail-panel';

type MediaDetailLoaderProps = {
    id: string;
    onChangedChange: (changed: boolean) => void;
    onDeleted: () => void;
};

/**
 * Loads one media item into the sheet. Data already shown wins over a later failed refresh, so a
 * refresh never replaces the form (and its unsaved edits) with an error.
 */
export const MediaDetailLoader = ({ id, onChangedChange, onDeleted }: MediaDetailLoaderProps) => {
    const { data, error, isPending, refetch } = useMediaDetailQuery(id);

    if (data) {
        return <MediaDetailPanel media={data} onChangedChange={onChangedChange} onDeleted={onDeleted} />;
    }

    return (
        <>
            <SheetHeader className="pr-8">
                <SheetTitle className="text-primary">{MEDIA_TEXT.details.title}</SheetTitle>
            </SheetHeader>
            {isPending && <LoadingBlock rows={4} />}
            {error && <QueryErrorMessage error={error} message={MEDIA_TEXT.details.loadFailed} onRetry={refetch} />}
        </>
    );
};
