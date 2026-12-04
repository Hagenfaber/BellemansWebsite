import type { MediaItem } from '../types';

/** A JPEG as the Admin API returns it, for tests; override what the test is about. */
export const fixtureMedia = (overrides: Partial<MediaItem> = {}): MediaItem => ({
    id: '0193a6a0-0000-7000-8000-00000000a001',
    kind: 'image',
    fileName: 'fietsers-op-de-dijk.jpg',
    contentType: 'image/jpeg',
    size: 2_400_000,
    width: 1920,
    height: 1080,
    focalX: 0.5,
    focalY: 0.5,
    widths: [320, 640, 960, 1280, 1920],
    alt: { nl: 'Twee fietsers op de dijk' },
    url: 'https://media.example.test/images/a001/original.jpg',
    srcset: 'https://media.example.test/images/a001/320.webp 320w',
    thumbnailUrl: 'https://media.example.test/images/a001/320.webp',
    createdAt: '2026-12-01T10:00:00Z',
    createdBy: 'editor',
    usageCount: 0,
    ...overrides,
});
