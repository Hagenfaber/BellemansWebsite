import { Button } from '@brickhouse/ui/ui/button';
import { Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { PageHeader } from '@/components/layout';
import { useDebouncedValue } from '../hooks/use-debounced-value';
import { useMediaUploads } from '../hooks/use-media-uploads';
import type { MediaKindFilter } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { KindFilter } from './kind-filter';
import { MediaDetailSheet } from './media-detail-sheet';
import { MediaLibraryResults } from './media-library-results';
import { MediaSearch } from './media-search';
import { UploadDropZone } from './upload-drop-zone';
import { UploadProgressList } from './upload-progress-list';

const SEARCH_DELAY_MS = 300;

/**
 * The media library: upload (header button, drop zone or file picker), search and filter by kind, and a
 * grid of cards that open the detail panel.
 */
export const MediaLibraryPage = () => {
    const [kind, setKind] = useState<MediaKindFilter>('all');
    const [search, setSearch] = useState('');
    const settledSearch = useDebouncedValue(search, SEARCH_DELAY_MS);
    const [openId, setOpenId] = useState<string>();
    const uploads = useMediaUploads();
    const fileInput = useRef<HTMLInputElement>(null);

    return (
        <>
            <PageHeader title={MEDIA_TEXT.heading} description={MEDIA_TEXT.intro}>
                <Button onClick={() => fileInput.current?.click()}>
                    <Upload aria-hidden="true" />
                    {MEDIA_TEXT.upload.button}
                </Button>
            </PageHeader>
            <UploadDropZone ref={fileInput} onFiles={(files) => uploads.start(files)} />
            <UploadProgressList
                uploads={uploads.uploads}
                onDismiss={uploads.dismiss}
                onClearFinished={uploads.clearFinished}
            />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <MediaSearch value={search} onChange={setSearch} />
                <KindFilter value={kind} onChange={setKind} />
            </div>
            <MediaLibraryResults kind={kind} search={settledSearch} onOpen={(media) => setOpenId(media.id)} />
            <MediaDetailSheet id={openId} onClose={() => setOpenId(undefined)} />
        </>
    );
};
