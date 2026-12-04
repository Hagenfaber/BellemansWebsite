import { describe, expect, it } from 'vitest';
import {
    asValues,
    readBoolean,
    readImage,
    readLink,
    readList,
    readOption,
    readText,
    readVideo,
} from './resolved-values';

const IMAGE = {
    mediaId: 'm1',
    url: 'https://media/1280.webp',
    srcset: 'https://media/640.webp 640w',
    width: 1366,
    height: 2048,
    alt: 'lopende dames',
    focalX: 0.3,
    focalY: 0.7,
};

describe('readText / readBoolean / readOption', () => {
    const values = { title: 'Mijn missie', count: 3, flag: true, columns: '4', bad: 'x' };

    it('reads strings and falls back to "" for anything else', () => {
        expect(readText(values, 'title')).toBe('Mijn missie');
        expect(readText(values, 'count')).toBe('');
        expect(readText(values, 'missing')).toBe('');
    });

    it('reads booleans with a fallback', () => {
        expect(readBoolean(values, 'flag')).toBe(true);
        expect(readBoolean(values, 'title')).toBe(false);
        expect(readBoolean(values, 'missing', true)).toBe(true);
    });

    it('accepts only known options', () => {
        expect(readOption(values, 'columns', ['2', '3', '4'] as const, '3')).toBe('4');
        expect(readOption(values, 'bad', ['2', '3', '4'] as const, '3')).toBe('3');
    });
});

describe('readImage', () => {
    it('narrows a resolved image', () => {
        expect(readImage({ image: IMAGE }, 'image')).toEqual(IMAGE);
    });

    it('defaults missing numbers and the focal point to the centre', () => {
        expect(readImage({ image: { mediaId: 'm', url: 'u' } }, 'image')).toEqual({
            mediaId: 'm',
            url: 'u',
            srcset: '',
            width: 0,
            height: 0,
            alt: '',
            focalX: 0.5,
            focalY: 0.5,
        });
    });

    it('rejects values without url or media id', () => {
        expect(readImage({ image: { mediaId: 'm' } }, 'image')).toBeUndefined();
        expect(readImage({ image: 'u' }, 'image')).toBeUndefined();
    });
});

describe('readVideo / readLink', () => {
    it('narrows a video and defaults the content type', () => {
        expect(readVideo({ v: { mediaId: 'v1', url: 'https://media/a.mp4' } }, 'v')).toEqual({
            mediaId: 'v1',
            url: 'https://media/a.mp4',
            contentType: 'video/mp4',
        });
        expect(readVideo({ v: { mediaId: 'v1' } }, 'v')).toBeUndefined();
    });

    it('narrows a link and requires a label and an href', () => {
        expect(readLink({ l: { label: 'Lees meer', href: '/wiki', external: false } }, 'l')).toEqual({
            label: 'Lees meer',
            href: '/wiki',
            external: false,
        });
        expect(readLink({ l: { label: 'Instagram', href: 'https://x', external: true } }, 'l')?.external).toBe(true);
        expect(readLink({ l: { label: '', href: '/wiki' } }, 'l')).toBeUndefined();
        expect(readLink({ l: { label: 'Leeg', href: '' } }, 'l')).toBeUndefined();
    });
});

describe('readList', () => {
    it('keeps items with an id and normalises their values', () => {
        const values = { items: [{ id: 'a', values: { text: 'x' } }, { id: 'b' }, { values: {} }, 'nope'] };
        expect(readList(values, 'items')).toEqual([
            { id: 'a', values: { text: 'x' } },
            { id: 'b', values: {} },
        ]);
    });

    it('is empty for a missing or malformed list', () => {
        expect(readList({}, 'items')).toEqual([]);
        expect(readList({ items: {} }, 'items')).toEqual([]);
        expect(asValues(null)).toEqual({});
    });
});
