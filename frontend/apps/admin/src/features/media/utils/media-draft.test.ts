import { describe, expect, it } from 'vitest';
import { fixtureMedia } from './fixture-media';
import { altField, draftErrors, draftFromMedia, isDraftChanged, toUpdateRequest } from './media-draft';
import { mediaSummary } from './media-labels';
import { MEDIA_TEXT } from './media-text';

const saved = draftFromMedia(fixtureMedia({ alt: { nl: 'Fietsers', en: 'Cyclists' }, focalX: 0.3, focalY: 0.6 }));

describe('toUpdateRequest', () => {
    it('sends the name, the focal point and the alt texts in one body', () => {
        expect(toUpdateRequest(saved)).toEqual({
            fileName: 'fietsers-op-de-dijk.jpg',
            focalX: 0.3,
            focalY: 0.6,
            alt: { en: 'Cyclists', nl: 'Fietsers' },
        });
    });

    it('trims, and drops an emptied alt text', () => {
        const draft = { ...saved, fileName: '  nieuw.jpg ', alt: { nl: ' Fietsers ', en: '   ' } };

        expect(toUpdateRequest(draft)).toMatchObject({ fileName: 'nieuw.jpg', alt: { nl: 'Fietsers' } });
    });
});

describe('isDraftChanged', () => {
    it('is false for the saved values', () => {
        expect(isDraftChanged(saved, saved)).toBe(false);
    });

    it('is true after a change to the name, the focal point or an alt text', () => {
        expect(isDraftChanged({ ...saved, fileName: 'ander.jpg' }, saved)).toBe(true);
        expect(isDraftChanged({ ...saved, focal: { x: 0.31, y: 0.6 } }, saved)).toBe(true);
        expect(isDraftChanged({ ...saved, alt: { ...saved.alt, fr: 'Cyclistes' } }, saved)).toBe(true);
    });

    it('ignores what the PUT would not send: an empty new language, whitespace, key order', () => {
        expect(isDraftChanged({ ...saved, alt: { ...saved.alt, fr: '' } }, saved)).toBe(false);
        expect(isDraftChanged({ ...saved, fileName: `${saved.fileName} ` }, saved)).toBe(false);
        expect(isDraftChanged({ ...saved, alt: { en: 'Cyclists', nl: 'Fietsers' } }, saved)).toBe(false);
    });
});

describe('draftErrors', () => {
    it('is empty for a valid draft', () => {
        expect(draftErrors(saved)).toEqual({});
    });

    it('needs a file name', () => {
        expect(draftErrors({ ...saved, fileName: '  ' })).toEqual({ fileName: MEDIA_TEXT.details.fileNameRequired });
    });

    it('limits each alt text to 500 characters', () => {
        const errors = draftErrors({ ...saved, alt: { nl: 'a'.repeat(500), en: 'b'.repeat(501) } });

        expect(Object.keys(errors)).toEqual([altField('en')]);
        expect(errors['alt.en']).toBe(MEDIA_TEXT.alt.tooLong(500));
    });
});

describe('mediaSummary', () => {
    it('is the dimensions of an image and the size of an unmeasured video', () => {
        expect(mediaSummary(fixtureMedia())).toBe('1920 × 1080');
        expect(mediaSummary({ width: null, height: null, size: 12_500_000 })).toMatch(/^12,5\sMB$/);
    });
});
