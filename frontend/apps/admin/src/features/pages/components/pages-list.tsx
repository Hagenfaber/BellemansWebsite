import { SortableList } from '@/components/sortable';
import { moveElement } from '@/features/editor/utils';
import { useReorderPagesMutation } from '../api/use-reorder-pages-mutation';
import { useDuplicatePage } from '../hooks/use-duplicate-page';
import type { PageSummary } from '../types';
import { pageTitle } from '../utils/page-title';
import { isPost, postCounts } from '../utils/posts';
import { PageRow } from './page-row';

type PagesListProps = {
    /** Every page and post; the list shows the pages, a blog page with its number of posts. */
    pages: PageSummary[];
    defaultLanguage: string;
};

/** The pages in menu order (posts live in the blog); dragging (or the keyboard) reorders them and saves at once. */
export const PagesList = ({ pages: all, defaultLanguage }: PagesListProps) => {
    const reorder = useReorderPagesMutation();
    const duplicate = useDuplicatePage();
    const pages = all.filter((page) => !isPost(page));
    const counts = postCounts(all);
    const titles = new Map(all.map((page) => [page.id, pageTitle(page, defaultLanguage)]));
    const titleOf = (id: string) => titles.get(id) ?? id;

    return (
        <SortableList
            ids={pages.map((page) => page.id)}
            labelOf={titleOf}
            onMove={(from, to) => reorder.mutate(moveElement(pages, from, to))}
        >
            <ul className="grid gap-2">
                {pages.map((page) => (
                    <li key={page.id}>
                        <PageRow
                            page={page}
                            title={titleOf(page.id)}
                            defaultLanguage={defaultLanguage}
                            postCount={counts.get(page.id) ?? 0}
                            redirectTargets={pages
                                .filter((other) => other.id !== page.id)
                                .map((other) => ({ id: other.id, title: titleOf(other.id) }))}
                            onDuplicate={() => duplicate(page.id, titleOf(page.id))}
                        />
                    </li>
                ))}
            </ul>
        </SortableList>
    );
};
