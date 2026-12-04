export type PageStatus = 'published' | 'changed' | 'draft';

type BadgeVariant = 'default' | 'accent' | 'outline' | 'muted' | 'destructive';

const VARIANTS: Record<PageStatus, BadgeVariant> = {
    published: 'accent',
    changed: 'outline',
    draft: 'muted',
};

const isStatus = (value: string): value is PageStatus => value in VARIANTS;

/** The badge colour of a status; an unknown status shows as a draft. */
export const statusVariant = (status: string): BadgeVariant => (isStatus(status) ? VARIANTS[status] : 'muted');

export const asPageStatus = (status: string): PageStatus => (isStatus(status) ? status : 'draft');

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The status as the editor sees it now: never published, published as is, or changed since. */
export const localStatus = (document: unknown, published: unknown): PageStatus => {
    if (published === null || published === undefined) {
        return 'draft';
    }

    return same(document, published) ? 'published' : 'changed';
};
