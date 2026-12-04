import type { ResolvedSection } from '@/lib/api/types';
import { CMS_ATTRIBUTES } from '@/lib/preview/preview-protocol';
import { useSite } from '@/lib/site/site-context';
import { isSectionType } from '../utils/section-readers';
import { SECTION_COMPONENTS } from './section-registry';

const warnUnknownType = (section: ResolvedSection) => {
    if (import.meta.env.DEV) {
        console.warn(`[sections] No renderer for section type "${section.type}" (${section.id})`);
    }
};

type PageSectionsProps = {
    sections: readonly ResolvedSection[];
};

/**
 * Renders a page's sections in order. In preview every section is wrapped in a marker the click-to-edit
 * handler reads; on the live site sections render bare, with no CMS markup.
 */
export const PageSections = ({ sections }: PageSectionsProps) => {
    const { preview } = useSite();

    return sections.map((section, position) => {
        if (!isSectionType(section.type)) {
            warnUnknownType(section);
            return null;
        }

        const Section = SECTION_COMPONENTS[section.type];
        if (!preview) {
            return <Section key={section.id} section={section} position={position} />;
        }

        const markers = { [CMS_ATTRIBUTES.section]: section.id, [CMS_ATTRIBUTES.sectionType]: section.type };
        return (
            <div key={section.id} {...markers}>
                <Section section={section} position={position} />
            </div>
        );
    });
};
