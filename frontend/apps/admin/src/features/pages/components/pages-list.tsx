import { SortableList } from '@/components/sortable';
import { moveElement } from '@/features/editor/utils';
import { useReorderPagesMutation } from '../api/use-reorder-pages-mutation';
import { useDuplicatePage } from '../hooks/use-duplicate-page';
import type { PageSummary } from '../types';
import { pageTitle } from '../utils/page-title';
import { PageRow } from './page-row';

type PagesListProps = {
    pages: PageSummary[];
    defaultLanguage: string;
};

/** The pages in menu order; dragging (or the keyboard) reorders them and saves at once. */
export const PagesList = ({ pages, defaultLanguage }: PagesListProps) => {
    const reorder = useReorderPagesMutation();
    const duplicate = useDuplicatePage();
    const titles = new Map(pages.map((page) => [page.id, pageTitle(page, defaultLanguage)]));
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
