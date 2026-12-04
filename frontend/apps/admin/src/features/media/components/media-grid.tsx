import type { MediaItem } from '../types';
import { MEDIA_TEXT } from '../utils/media-text';
import { MediaCard } from './media-card';

type MediaGridProps = {
    items: MediaItem[];
    onOpen: (media: MediaItem) => void;
};

/** The library as a responsive grid of cards: two columns on a phone, up to six on a wide screen. */
export const MediaGrid = ({ items, onOpen }: MediaGridProps) => (
    <ul
        aria-label={MEDIA_TEXT.grid.label}
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6"
    >
        {items.map((media) => (
            <li key={media.id} className="flex">
                <MediaCard media={media} onOpen={onOpen} />
            </li>
        ))}
    </ul>
);
