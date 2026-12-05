import { describe, expect, it } from 'vitest';
import { fixtureContentModel, fixtureField } from '@/features/content-model/utils';
import type { PageDocument } from '../types';
import { cloneSection, newSection } from './field-defaults';
import { createHistory, withHistory } from './history';
import { pageReducer } from './page-reducer';
import { toPageDocument } from './parse-documents';

const model = fixtureContentModel();
const [heroType, cardsType] = model.sectionTypes;

const counter = () => {
    let next = 0;
    return () => {
        next += 1;
        return `id-${next}`;
    };
};

const emptyPage = (): PageDocument => ({ showInNavigation: true, localized: {}, sections: [] });

const pageWithSections = () => {
    const newId = counter();
    if (!heroType || !cardsType) {
        throw new Error('fixture');
    }

    const hero = newSection(heroType, 'nl', newId);
    const cards = newSection(cardsType, 'nl', newId);
    const document = pageReducer(pageReducer(emptyPage(), { type: 'addSection', section: hero, index: 0 }), {
        type: 'addSection',
        section: cards,
        index: 1,
    });
    return { document, hero, cards, newId };
};

describe('pageReducer: sections', () => {
    it('adds sections at an index with schema defaults', () => {
        const { document, hero, cards } = pageWithSections();

        expect(document.sections.map((section) => section.id)).toEqual([hero.id, cards.id]);
        expect(hero.values).toEqual({ layout: 'split', dark: true });
        expect(cards.values.heading).toEqual({ nl: 'Ons aanbod' });
        expect(cards.values.items).toEqual([{ id: 'id-3', values: {} }]);
    });

    it('moves, hides and removes sections', () => {
        const { document, hero, cards } = pageWithSections();

        const moved = pageReducer(document, { type: 'moveSection', from: 1, to: 0 });
        expect(moved.sections.map((section) => section.id)).toEqual([cards.id, hero.id]);

        const hidden = pageReducer(moved, { type: 'setSectionHidden', sectionId: hero.id, hidden: true });
        expect(hidden.sections[1]?.hidden).toBe(true);

        const removed = pageReducer(hidden, { type: 'removeSection', sectionId: cards.id });
        expect(removed.sections.map((section) => section.id)).toEqual([hero.id]);
    });

    it('duplicates a section right after the original, with fresh ids for it and its list items', () => {
        const { document, cards, newId } = pageWithSections();
        const copy = cloneSection(cards, newId);

        const next = pageReducer(document, { type: 'duplicateSection', sectionId: cards.id, copy });

        expect(next.sections.map((section) => section.id)).toEqual([document.sections[0]?.id, cards.id, copy.id]);
        expect(copy.id).not.toBe(cards.id);
        expect((copy.values.items as { id: string }[])[0]?.id).not.toBe(
            (cards.values.items as { id: string }[])[0]?.id,
        );
    });

    it('creates a language entry on first edit of its settings', () => {
        const next = pageReducer(emptyPage(), { type: 'setLocalized', language: 'en', patch: { slug: 'about' } });

        expect(next.localized.en).toMatchObject({ slug: 'about', published: false, noIndex: false, ogImage: null });
    });

    it("sets a post's date and cover image, keeping the other", () => {
        const post: PageDocument = { ...emptyPage(), post: { date: '2025-01-15', coverImage: null } };
        const cover = { mediaId: 'm1', alt: 'Cover' };

        const withCover = pageReducer(post, { type: 'setPost', patch: { coverImage: cover } });
        const redated = pageReducer(withCover, { type: 'setPost', patch: { date: '2025-02-01' } });

        expect(redated.post).toEqual({ date: '2025-02-01', coverImage: cover });
        expect(post.post).toEqual({ date: '2025-01-15', coverImage: null });
    });
});

describe('toPageDocument: posts', () => {
    it("reads a post's metadata and excerpt, and leaves an ordinary page without post data", () => {
        const post = toPageDocument({
            localized: { nl: { slug: 'artikel', excerpt: 'Kort.' } },
            post: { date: '2025-01-15', coverImage: { mediaId: 'm1', alt: null } },
        });
        const page = toPageDocument({ localized: { nl: { slug: 'over' } } });

        expect(post.post).toEqual({ date: '2025-01-15', coverImage: { mediaId: 'm1', alt: '' } });
        expect(post.localized.nl?.excerpt).toBe('Kort.');
        expect(page).not.toHaveProperty('post');
    });
});

describe('pageReducer: values', () => {
    const title = fixtureField(model, 'hero', 'title');
    const layout = fixtureField(model, 'hero', 'layout');
    const itemTitle = fixtureField(model, 'cards', 'items').fields[1];

    it('sets a translatable value per language and removes a cleared language', () => {
        const { document, hero } = pageWithSections();
        const path = { sectionId: hero.id };

        const nl = pageReducer(document, { type: 'setValue', path, field: title, language: 'nl', value: 'Hallo' });
        const en = pageReducer(nl, { type: 'setValue', path, field: title, language: 'en', value: 'Hello' });
        expect(en.sections[0]?.values.title).toEqual({ nl: 'Hallo', en: 'Hello' });

        const cleared = pageReducer(en, { type: 'setValue', path, field: title, language: 'en', value: '' });
        expect(cleared.sections[0]?.values.title).toEqual({ nl: 'Hallo' });
    });

    it('sets a raw value whatever the language', () => {
        const { document, hero } = pageWithSections();

        const next = pageReducer(document, {
            type: 'setValue',
            path: { sectionId: hero.id },
            field: layout,
            language: 'en',
            value: 'background',
        });

        expect(next.sections[0]?.values.layout).toBe('background');
    });

    it('edits, adds, moves, duplicates and removes list items', () => {
        const { document, cards } = pageWithSections();
        const path = { sectionId: cards.id };
        const firstId = (cards.values.items as { id: string }[])[0]?.id ?? '';
        if (!itemTitle) {
            throw new Error('fixture');
        }

        let next = pageReducer(document, {
            type: 'setValue',
            path: { ...path, item: { listField: 'items', itemId: firstId } },
            field: itemTitle,
            language: 'nl',
            value: 'Eerste',
        });
        next = pageReducer(next, { type: 'addItem', path, listField: 'items', item: { id: 'second', values: {} } });
        next = pageReducer(next, { type: 'moveItem', path, listField: 'items', from: 1, to: 0 });
        next = pageReducer(next, { type: 'duplicateItem', path, listField: 'items', itemId: firstId, newId: 'copy' });
        const items = () => next.sections[1]?.values.items as { id: string; values: Record<string, unknown> }[];
        expect(items().map((item) => item.id)).toEqual(['second', firstId, 'copy']);
        expect(items()[2]?.values.title).toEqual({ nl: 'Eerste' });

        next = pageReducer(next, { type: 'removeItem', path, listField: 'items', itemId: 'second' });
        expect(items().map((item) => item.id)).toEqual([firstId, 'copy']);
    });
});

describe('withHistory', () => {
    const reducer = withHistory(pageReducer);
    const title = fixtureField(model, 'hero', 'title');

    const typing = (sectionId: string, value: string, at: number) => ({
        type: 'apply' as const,
        action: { type: 'setValue' as const, path: { sectionId }, field: title, language: 'nl', value },
        at,
        coalesceKey: `${sectionId}.title.nl`,
    });

    it('undoes and redoes', () => {
        const { hero } = pageWithSections();
        const start = createHistory(pageWithSections().document);

        const edited = reducer(start, { type: 'apply', action: { type: 'removeSection', sectionId: hero.id }, at: 0 });
        expect(edited.present.sections).toHaveLength(1);

        const undone = reducer(edited, { type: 'undo' });
        expect(undone.present).toBe(start.present);

        const redone = reducer(undone, { type: 'redo' });
        expect(redone.present.sections).toHaveLength(1);
    });

    it('makes quick typing in one field a single undo step, but not slow or different edits', () => {
        const { document, hero } = pageWithSections();
        let history = createHistory(document);
        history = reducer(history, typing(hero.id, 'H', 0));
        history = reducer(history, typing(hero.id, 'Ha', 300));
        history = reducer(history, typing(hero.id, 'Hal', 600));
        expect(history.past).toHaveLength(1);

        history = reducer(history, typing(hero.id, 'Hallo', 5000));
        expect(history.past).toHaveLength(2);
        expect(reducer(history, { type: 'undo' }).present.sections[0]?.values.title).toEqual({ nl: 'Hal' });
    });

    it('drops the redo branch on a new edit, and reset starts over', () => {
        const { document, hero } = pageWithSections();
        let history = reducer(createHistory(document), typing(hero.id, 'A', 0));
        history = reducer(history, { type: 'undo' });
        history = reducer(history, typing(hero.id, 'B', 5000));
        expect(history.future).toHaveLength(0);

        const reset = reducer(history, { type: 'reset', present: document });
        expect(reset).toEqual({ past: [], present: document, future: [] });
    });

    it('ignores undo and redo at the ends', () => {
        const history = createHistory(emptyPage());

        expect(reducer(history, { type: 'undo' })).toBe(history);
        expect(reducer(history, { type: 'redo' })).toBe(history);
    });
});
