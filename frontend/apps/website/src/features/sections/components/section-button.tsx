import { cn } from '@brickhouse/ui/utils';
import { ArrowRightIcon } from '@radix-ui/react-icons';
import { SiteLink } from '@/components/layout';
import type { ResolvedLink } from '@/lib/content/resolved-values';
import { BUTTON_CLASSES } from '../utils/section-styles';

type SectionButtonProps = {
    link: ResolvedLink;
    cmsAttributes?: Partial<Record<string, string>>;
};

/** A green pill button with an arrow, as in the closing call-to-action sections. */
export const SectionButton = ({ link, cmsAttributes }: SectionButtonProps) => (
    <SiteLink
        href={link.href}
        external={link.external}
        className={cn(BUTTON_CLASSES, 'flex items-center justify-center')}
        {...cmsAttributes}
    >
        {link.label}
        <ArrowRightIcon className="ml-2" />
    </SiteLink>
);
