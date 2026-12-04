import type { ResolvedSection } from '@/lib/api/types';

/** Every section renderer gets its resolved section and its position on the page (0 = first). */
export type SectionProps = {
    section: ResolvedSection;
    position: number;
};
