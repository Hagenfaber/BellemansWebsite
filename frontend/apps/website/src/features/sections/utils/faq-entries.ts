import type { ResolvedSection } from '@/lib/api/types';
import type { FaqEntry } from '@/lib/seo/faq-structured-data';
import { readFaq } from './section-readers';

/** Every question of every FAQ section on a page, for the page's FAQPage JSON-LD. */
export const collectFaqEntries = (sections: readonly ResolvedSection[]): FaqEntry[] =>
    sections
        .filter((section) => section.type === 'faq')
        .flatMap((section) => readFaq(section.values).items.map(({ question, answer }) => ({ question, answer })));
