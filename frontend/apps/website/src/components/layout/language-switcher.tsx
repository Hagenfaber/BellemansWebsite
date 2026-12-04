import { cn } from '@brickhouse/ui/utils';
import type { MouseEventHandler } from 'react';
import { buildLanguageLinks } from '@/lib/site/language-links';
import { useSite } from '@/lib/site/site-context';
import { SiteLink } from './site-link';

type LanguageSwitcherProps = {
    className?: string;
    onNavigate?: MouseEventHandler<HTMLAnchorElement>;
};

/** Links to the current page in every published language; renders nothing on a single-language site. */
export const LanguageSwitcher = ({ className, onNavigate }: LanguageSwitcherProps) => {
    const { site, globals, page } = useSite();
    const links = buildLanguageLinks({
        language: site.language,
        defaultLanguage: site.defaultLanguage,
        languages: site.languages,
        alternates: page?.alternates ?? [],
    });
    if (links.length === 0) {
        return null;
    }

    return (
        <ul aria-label={globals.languageSwitcherLabel} className={cn('flex items-center', className)}>
            {links.map((link) => (
                <li key={link.code}>
                    <SiteLink
                        href={link.href}
                        hrefLang={link.code}
                        lang={link.code}
                        title={link.name}
                        aria-label={link.name}
                        aria-current={link.current ? 'page' : undefined}
                        onClick={onNavigate}
                        className={cn(
                            'text-sm font-medium p-2 hover:text-site-accent',
                            link.current && 'text-site-accent',
                        )}
                    >
                        {link.label}
                    </SiteLink>
                </li>
            ))}
        </ul>
    );
};
