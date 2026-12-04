import { useState } from 'react';
import { toast } from 'sonner';
import { describeQueryError } from '@/components/feedback';
import { useApiClient } from '@/lib/api/client';
import { fetchExport } from '../api/fetch-export';
import { exportFileName } from '../utils/export-file-name';
import { EXPORT_TEXT } from '../utils/export-text';
import { saveBlob } from '../utils/save-blob';

type UseExportDownloadReturn = {
    download: () => Promise<void>;
    isPending: boolean;
};

/**
 * Downloads the export and saves it as `website-export-<today>.json`, with a toast either way. A read,
 * not a mutation: the query client's "Opslaan is niet gelukt" toast would be the wrong words here.
 */
export const useExportDownload = (): UseExportDownloadReturn => {
    const api = useApiClient();
    const [isPending, setIsPending] = useState(false);

    const download = async () => {
        setIsPending(true);
        try {
            const blob = await fetchExport(api);
            const fileName = exportFileName(new Date());
            saveBlob(blob, fileName);
            toast.success(EXPORT_TEXT.done(fileName));
        } catch (error) {
            toast.error(describeQueryError(error, EXPORT_TEXT.failed));
        } finally {
            setIsPending(false);
        }
    };

    return { download, isPending };
};
