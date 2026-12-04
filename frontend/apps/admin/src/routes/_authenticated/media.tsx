import { createFileRoute } from '@tanstack/react-router';
import { MediaLibraryPage } from '@/features/media/components';
import { MEDIA_TEXT } from '@/features/media/utils';
import { APP_TEXT } from '@/lib/ui-text';

export const Route = createFileRoute('/_authenticated/media')({
    head: () => ({ meta: [{ title: APP_TEXT.documentTitle(MEDIA_TEXT.heading) }] }),
    component: MediaLibraryPage,
});
