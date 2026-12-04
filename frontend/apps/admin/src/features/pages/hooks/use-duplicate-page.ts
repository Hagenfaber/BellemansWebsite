import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { useDuplicatePageMutation } from '../api/use-duplicate-page-mutation';
import { PAGES_TEXT } from '../utils/pages-text';

/** Duplicates a page and opens the copy in the builder. */
export const useDuplicatePage = () => {
    const mutation = useDuplicatePageMutation();
    const navigate = useNavigate();

    return (pageId: string, title: string) =>
        mutation.mutate(pageId, {
            onSuccess: async (copyId) => {
                toast.success(PAGES_TEXT.overview.duplicated(title));
                await navigate({ to: '/pages/$pageId', params: { pageId: copyId } });
            },
        });
};
