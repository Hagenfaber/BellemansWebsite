import { MESSAGES_TEXT } from './messages-text';

/** Where a page starts (`skip`), how long it is (`take`) and how many items there are in total. */
export type PageWindow = {
    skip: number;
    take: number;
    total: number;
};

export type PageState = {
    /** 1-based number of the first item on the page; 0 when there are none. */
    from: number;
    /** 1-based number of the last item on the page. */
    to: number;
    total: number;
    hasPrevious: boolean;
    hasNext: boolean;
    previousSkip: number;
    nextSkip: number;
};

/** What the pagination controls show and where Vorige and Volgende go. */
export const pageState = ({ skip, take, total }: PageWindow): PageState => ({
    from: total > 0 ? Math.min(skip + 1, total) : 0,
    to: Math.min(skip + take, total),
    total,
    hasPrevious: skip > 0,
    hasNext: skip + take < total,
    previousSkip: Math.max(skip - take, 0),
    nextSkip: skip + take,
});

/** The `skip` of the last page, for a page that no longer exists after a delete. */
export const lastPageSkip = (total: number, take: number): number => {
    if (total <= 0) {
        return 0;
    }

    return Math.floor((total - 1) / take) * take;
};

/** "1–25 van 87". */
export const pageRangeText = ({ from, to, total }: PageState): string => {
    if (total <= 0) {
        return MESSAGES_TEXT.pagination.empty;
    }

    return MESSAGES_TEXT.pagination.range(from, to, total);
};
