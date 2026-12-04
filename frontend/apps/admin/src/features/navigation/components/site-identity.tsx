import { ProductMark } from '@/components/layout';
import { useSiteBranding } from '@/features/globals/hooks';
import { useMediaDetailQuery } from '@/features/media/api';
import { APP_TEXT } from '@/lib/ui-text';

/** The site's logo and name from its published globals, under the product's own name; neutral without them. */
export const SiteIdentity = () => {
    const { name, logoMediaId } = useSiteBranding();
    const logo = useMediaDetailQuery(logoMediaId ?? '');
    const logoUrl = logoMediaId ? (logo.data?.thumbnailUrl ?? logo.data?.url) : undefined;

    return (
        <span className="flex items-center gap-3">
            {logoUrl ? (
                // biome-ignore lint/performance/noImgElement: a client-only SPA with no image optimiser to defer to.
                <img src={logoUrl} alt="" className="h-9 max-w-24 object-contain" />
            ) : (
                <ProductMark />
            )}
            <span className="flex flex-col leading-tight">
                <span className="text-sm font-semibold">{name ?? APP_TEXT.title}</span>
                {name && <span className="text-xs text-primary-foreground/70">{APP_TEXT.title}</span>}
            </span>
        </span>
    );
};
