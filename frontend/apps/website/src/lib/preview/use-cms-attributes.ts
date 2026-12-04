import { useSite } from '@/lib/site/site-context';
import { CMS_ATTRIBUTES } from './preview-protocol';

type CmsAttributes = Partial<Record<string, string>>;

type UseCmsAttributesReturn = {
    /** Marks the element that shows a field, e.g. `{...cms.field('title')}`. */
    field: (name: string) => CmsAttributes;
    /** Marks the root element of a list item. */
    item: (id: string) => CmsAttributes;
};

const NONE: CmsAttributes = {};

/** `data-cms-*` attributes for click-to-edit; empty outside preview so live pages carry no CMS markup. */
export const useCmsAttributes = (): UseCmsAttributesReturn => {
    const { preview } = useSite();
    if (!preview) {
        return { field: () => NONE, item: () => NONE };
    }

    return {
        field: (name) => ({ [CMS_ATTRIBUTES.field]: name }),
        item: (id) => ({ [CMS_ATTRIBUTES.item]: id }),
    };
};
