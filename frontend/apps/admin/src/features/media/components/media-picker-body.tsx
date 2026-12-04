import { useState } from 'react';
import { useDebouncedValue } from '../hooks/use-debounced-value';
import { useMediaUploads } from '../hooks/use-media-uploads';
import type { MediaItem, MediaKind } from '../types';
import { MediaPickerResults } from './media-picker-results';
import { MediaSearch } from './media-search';
import { UploadDropZone } from './upload-drop-zone';
import { UploadProgressList } from './upload-progress-list';

type MediaPickerBodyProps = {
    kind: MediaKind;
    selectedId: string | undefined;
    onPick: (media: MediaItem) => void;
};

const SEARCH_DELAY_MS = 300;

/**
 * The picker's content: upload one file of the kind (it is picked as soon as it is in the library),
 * or search and pick an existing one. Closing the picker cancels an upload that is still running.
 */
export const MediaPickerBody = ({ kind, selectedId, onPick }: MediaPickerBodyProps) => {
    const [search, setSearch] = useState('');
    const settledSearch = useDebouncedValue(search, SEARCH_DELAY_MS);
    const uploads = useMediaUploads();

    return (
        <div className="grid gap-4">
            <UploadDropZone
                kind={kind}
                multiple={false}
                onFiles={(files) => uploads.start(files.slice(0, 1), { kind, onUploaded: onPick })}
                className="py-5"
            />
            <UploadProgressList
                uploads={uploads.uploads}
                onDismiss={uploads.dismiss}
                onClearFinished={uploads.clearFinished}
            />
            <MediaSearch value={search} onChange={setSearch} />
            <MediaPickerResults kind={kind} search={settledSearch} selectedId={selectedId} onPick={onPick} />
        </div>
    );
};
