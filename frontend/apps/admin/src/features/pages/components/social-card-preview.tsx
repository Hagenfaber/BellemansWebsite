import { ImageOff } from 'lucide-react';
import { MediaPreview } from '@/features/media/components';
import { PAGES_TEXT } from '../utils/pages-text';
import { truncateForSnippet } from '../utils/seo-checks';

type SocialCardPreviewProps = {
    host: string;
    title: string;
    description: string;
    imageMediaId?: string;
};

const CARD_TITLE_LENGTH = 70;
const CARD_DESCRIPTION_LENGTH = 110;

/** A large-image share card, as most social networks show a link. */
export const SocialCardPreview = ({ host, title, description, imageMediaId }: SocialCardPreviewProps) => (
    <figure className="overflow-hidden rounded-lg border border-border bg-white">
        <figcaption className="sr-only">{PAGES_TEXT.seo.social}</figcaption>
        {imageMediaId ? (
            <MediaPreview mediaId={imageMediaId} kind="image" className="aspect-[1.91/1] h-auto w-full" />
        ) : (
            <div className="flex aspect-[1.91/1] items-center justify-center bg-muted text-muted-foreground">
                <ImageOff className="size-8" aria-hidden="true" />
            </div>
        )}
        <div className="grid gap-0.5 border-t border-border bg-[#f0f2f5] p-3">
            <span className="text-xs uppercase text-[#65676b]">{host}</span>
            <span className="font-semibold leading-snug text-[#050505]">
                {truncateForSnippet(title, CARD_TITLE_LENGTH)}
            </span>
            <span className="text-sm text-[#65676b]">{truncateForSnippet(description, CARD_DESCRIPTION_LENGTH)}</span>
        </div>
    </figure>
);
