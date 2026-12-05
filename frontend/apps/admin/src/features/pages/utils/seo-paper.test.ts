import { describe, expect, it } from 'vitest';
import { parseContentModel } from '@/features/content-model/utils';
import type { PageDocument } from '@/features/editor/types';
import { emptyLocalized } from '@/features/editor/utils';
import { markdownToHtml } from './seo-html';
import { analysisLocale, buildSeoPaper, seoPaperText } from './seo-paper';

const model = parseContentModel({
    sectionTypes: [
        {
            type: 'hero',
            fields: [
                { name: 'title', kind: 'text', seoRole: 'h1' },
                { name: 'eyebrow', kind: 'text', seoRole: 'ignore' },
                { name: 'intro', kind: 'longText' },
                { name: 'image', kind: 'image' },
                { name: 'button', kind: 'link' },
                { name: 'theme', kind: 'select', options: ['dark'] },
            ],
        },
        {
            type: 'cards',
            fields: [
                { name: 'title', kind: 'text', seoRole: 'h2' },
                {
                    name: 'items',
                    kind: 'list',
                    fields: [
                        { name: 'title', kind: 'text', seoRole: 'h3' },
                        { name: 'body', kind: 'markdown' },
                    ],
                },
            ],
        },
        { type: 'contactForm', excludeFromSeoAnalysis: true, fields: [{ name: 'title', kind: 'text', seoRole: 'h2' }] },
    ],
});

const document: PageDocument = {
    showInNavigation: true,
    localized: {
        nl: {
            ...emptyLocalized('', 'Home'),
            metaTitle: 'Sportpsycholoog in Gent',
            metaDescription: 'Begeleiding voor sporters.',
            focusKeyphrase: ' sportpsycholoog ',
            published: true,
        },
        en: { ...emptyLocalized('', 'Home'), published: true },
    },
    sections: [
        {
            id: 'a',
            type: 'hero',
            hidden: false,
            values: {
                title: { nl: 'Jouw <sportpsycholoog>', en: 'Your sports psychologist' },
                eyebrow: { nl: 'Welkom' },
                intro: { nl: 'Regel een\nregel twee' },
                image: { nl: { mediaId: 'm1', alt: 'Dieter "coach"' } },
                button: { nl: { label: 'Contact', target: { kind: 'page', pageId: 'p2' } } },
                theme: 'dark',
            },
        },
        { id: 'h', type: 'cards', hidden: true, values: { title: { nl: 'Verborgen' } } },
        {
            id: 'b',
            type: 'cards',
            hidden: false,
            values: {
                title: { nl: 'Aanbod' },
                items: [{ id: 'i1', values: { title: { nl: 'Mentale training' }, body: { nl: 'Met **focus**.' } } }],
            },
        },
        { id: 'c', type: 'contactForm', hidden: false, values: { title: { nl: 'Schrijf ons' } } },
    ],
};

const pagePathOf = (id: string, language: string) =>
    id === 'p2' ? (language === 'nl' ? '/contact' : '/en/contact') : undefined;
const context = { model, language: 'nl', defaultLanguage: 'nl', pagePathOf };

describe('seoPaperText', () => {
    it('reads visible sections in order: roles as headings, text as paragraphs, links, images and list items', () => {
        expect(seoPaperText(document.sections, context)).toBe(
            [
                '<h1>Jouw &lt;sportpsycholoog&gt;</h1><p>Regel een<br>regel twee</p>' +
                    '<img src="/media/m1" alt="Dieter &quot;coach&quot;"><p><a href="/contact">Contact</a></p>',
                '<h2>Aanbod</h2><h3>Mentale training</h3><p>Met <strong>focus</strong>.</p>',
                '',
            ].join('\n'),
        );
    });

    it('falls back to the default language and links to the page in the analysed language', () => {
        const html = seoPaperText(document.sections, { ...context, language: 'en' });

        expect(html).toContain('<h1>Your sports psychologist</h1>');
        expect(html).toContain('<h2>Aanbod</h2>');
        expect(html).toContain('<a href="/en/contact">Contact</a>');
    });

    it('drops links to unsafe addresses but keeps their text', () => {
        const sections = [
            {
                id: 'x',
                type: 'hero',
                hidden: false,
                values: { button: { nl: { label: 'Klik', target: { kind: 'url', url: 'javascript:alert(1)' } } } },
            },
        ];

        expect(seoPaperText(sections, context)).toBe('<p>Klik</p>');
    });
});

describe('markdownToHtml', () => {
    it('converts headings, lists, emphasis and safe links, escaping everything else', () => {
        expect(
            markdownToHtml(
                '## Kop\n\n- een\n- *twee*\n\nTekst <script>x</script> [site](https://a.be?a=1&b=2) [bad](javascript:x)',
            ),
        ).toBe(
            '<h2>Kop</h2><ul><li>een</li><li><em>twee</em></li></ul>' +
                '<p>Tekst &lt;script&gt;x&lt;/script&gt; <a href="https://a.be?a=1&amp;b=2">site</a> bad</p>',
        );
    });
});

describe('buildSeoPaper', () => {
    it('carries the keyphrase, SEO title, description, address and locale of the language', () => {
        const paper = buildSeoPaper({
            ...context,
            document,
            isHome: true,
            websiteUrl: 'https://buildyouredge.be',
            locale: analysisLocale('nl', 'nl_BE'),
            titleWidth: 230,
        });

        expect(paper).toMatchObject({
            keyphrase: 'sportpsycholoog',
            title: 'Sportpsycholoog in Gent',
            description: 'Begeleiding voor sporters.',
            slug: '',
            permalink: 'https://buildyouredge.be/',
            locale: 'nl_BE',
            titleWidth: 230,
            isFrontPage: true,
        });
    });

    it('uses the menu name without an SEO title, and leaves the title width out when unknown', () => {
        const paper = buildSeoPaper({
            ...context,
            language: 'en',
            document,
            isHome: true,
            websiteUrl: 'https://buildyouredge.be',
            locale: analysisLocale('en'),
        });

        expect(paper.title).toBe('Home');
        expect(paper.permalink).toBe('https://buildyouredge.be/en');
        expect(paper.locale).toBe('en_GB');
        expect('titleWidth' in paper).toBe(false);
    });

    it("gives a post the permalink under its blog page's path", () => {
        const paper = buildSeoPaper({
            ...context,
            document,
            isHome: false,
            websiteUrl: 'https://buildyouredge.be',
            locale: analysisLocale('nl'),
            ownPath: (slug, language) => `${language === 'nl' ? '' : `/${language}`}/blog/${slug || 'de-rol'}`,
        });

        expect(paper.permalink).toBe('https://buildyouredge.be/blog/de-rol');
    });
});
