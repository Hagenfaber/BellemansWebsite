import { useSite } from '@/lib/site/site-context';

const LOGO_SIZES = '80px';

/** The site's logo from the theme, or its name when the site has no logo. */
export const Logo = () => {
    const { globals } = useSite();
    if (!globals.logo) {
        return <span className="text-xl font-bold">{globals.siteName}</span>;
    }

    return (
        <img
            src={globals.logo.url}
            srcSet={globals.logo.srcset || undefined}
            sizes={LOGO_SIZES}
            alt={globals.logo.alt}
            className={'w-20'}
        />
    );
};
