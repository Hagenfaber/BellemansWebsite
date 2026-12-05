import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CONTACT_FORM_TEXT_FIELDS } from '@/features/contact/types';
import { PERSON_FIELDS, readGlobals } from '@/lib/site/globals';
import { IMAGE } from '@/lib/site/test-fixtures';
import { THEME_STYLE_FIELDS } from '@/lib/site/theme';
import {
    ARTICLE_BLOCK_STYLES,
    isSectionType,
    readArticle,
    readCallToAction,
    readCardGrid,
    readContactDetails,
    readContactForm,
    readFaq,
    readImageHero,
    readImageList,
    readQuote,
    readVideoHero,
    SECTION_TYPES,
} from './section-readers';

/** The schema-as-code the admin and backend use; the website must render exactly these types. */
const MODEL_PATH = '../../../../../../../backend/Brickhouse.Domain/ContentModel/section-types.json';
type Field = { name: string; kind: string; options?: Array<{ value: string }>; fields?: Field[] };
const model: { sectionTypes: Array<{ type: string; fields: Field[] }>; globals: { fields: Field[] } } = JSON.parse(
    readFileSync(fileURLToPath(new URL(MODEL_PATH, import.meta.url)), 'utf-8'),
);
const fieldsOf = (type: string) => model.sectionTypes.find((section) => section.type === type)?.fields ?? [];

describe('section-types.json and the website', () => {
    it('has a renderer for every section type and no others', () => {
        expect([...SECTION_TYPES].sort()).toEqual(model.sectionTypes.map((section) => section.type).sort());
        expect(isSectionType('cardGrid')).toBe(true);
        expect(isSectionType('carousel')).toBe(false);
    });

    it('knows every article block style', () => {
        const blocks = fieldsOf('article').find((field) => field.name === 'blocks');
        const style = blocks?.fields?.find((field) => field.name === 'style');
        expect(style?.options?.map((option) => option.value)).toEqual([...ARTICLE_BLOCK_STYLES]);
    });

    it('reads every contact form text', () => {
        expect(fieldsOf('contactForm').map((field) => field.name)).toEqual([...CONTACT_FORM_TEXT_FIELDS]);
    });

    it('reads every globals field, the theme style fields through themeStyle, the person fields as person', () => {
        const globals = Object.keys(readGlobals({})).filter((name) => name !== 'person');
        const read = [...globals, ...Object.values(PERSON_FIELDS), ...THEME_STYLE_FIELDS].sort();
        expect(read).toEqual(model.globals.fields.map((field) => field.name).sort());
    });
});

describe('section readers', () => {
    it('reads a card grid with its options and items', () => {
        const grid = readCardGrid({
            background: 'surface',
            title: 'Waarom slimme teams investeren',
            columns: '3',
            cardStyle: 'white',
            alignment: 'center',
            items: [{ id: 'i1', values: { icon: 'trophy', title: 'Hogere win-ratio', source: '(NBA)' } }],
            conclusion: 'Zorg dat jouw team niet achterblijft.',
        });
        expect(grid).toMatchObject({ background: 'surface', columns: '3', cardStyle: 'white', alignment: 'center' });
        expect(grid.items).toEqual([
            { id: 'i1', icon: 'trophy', title: 'Hogere win-ratio', description: '', source: '(NBA)' },
        ]);
    });

    it('falls back to schema defaults for unknown options and missing values', () => {
        expect(readCardGrid({ columns: '7', cardStyle: 'neon' })).toMatchObject({
            background: 'white',
            columns: '3',
            cardStyle: 'white',
            alignment: 'iconCenter',
            items: [],
            title: '',
        });
    });

    it('drops videos and links that did not resolve', () => {
        const hero = readVideoHero({
            title: 'Word mentaal onverslaanbaar',
            videos: [
                { id: 'v1', values: { video: { mediaId: 'm', url: 'https://media/a.mp4' } } },
                { id: 'v2', values: {} },
            ],
            callToAction: { label: 'Neem contact op', href: '/contact', external: false },
        });
        expect(hero.videos).toHaveLength(1);
        expect(hero.callToAction?.href).toBe('/contact');

        const cta = readCallToAction({
            links: [
                { id: 'l1', values: { link: { label: 'Lees meer', href: '/wiki' } } },
                { id: 'l2', values: {} },
            ],
        });
        expect(cta.links.map((item) => item.link.href)).toEqual(['/wiki']);
    });

    it('reads images, layouts and list variants', () => {
        expect(readImageHero({ layout: 'split', image: IMAGE }).image).toEqual(IMAGE);
        expect(readImageHero({ layout: 'sideways' }).layout).toBe('background');
        expect(readImageList({ variant: 'steps', imagePosition: 'right' })).toMatchObject({
            variant: 'steps',
            imagePosition: 'right',
        });
        expect(readQuote({ background: 'primary', quote: 'Q' })).toMatchObject({
            background: 'primary',
            quote: 'Q',
            image: undefined,
        });
    });

    it('reads FAQ items, contact details and article blocks', () => {
        expect(
            readFaq({ items: [{ id: 'q', values: { question: 'Wat kost het?', answer: '**72 EUR**' } }] }).items,
        ).toEqual([{ id: 'q', question: 'Wat kost het?', answer: '**72 EUR**' }]);
        expect(readContactDetails({ title: 'Neem contact op', pageTitle: true })).toMatchObject({ pageTitle: true });
        expect(readArticle({ blocks: [{ id: 'b', values: { style: 'unknown', body: 'x' } }] }).blocks[0]?.style).toBe(
            'paragraph',
        );
    });

    it('reads an image block with its image and caption', () => {
        const values = { style: 'image', image: IMAGE, caption: 'Op de piste' };
        expect(readArticle({ blocks: [{ id: 'i', values }] }).blocks[0]).toMatchObject({
            style: 'image',
            image: IMAGE,
            caption: 'Op de piste',
            body: '',
        });
    });

    it('reads every contact form text, "" when missing', () => {
        const texts = readContactForm({ submitLabel: 'Verzenden' });
        expect(texts.submitLabel).toBe('Verzenden');
        expect(texts.rateLimitMessage).toBe('');
        expect(Object.keys(texts)).toHaveLength(CONTACT_FORM_TEXT_FIELDS.length);
    });
});
