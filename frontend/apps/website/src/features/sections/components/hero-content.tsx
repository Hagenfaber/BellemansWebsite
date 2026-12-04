import { cn } from '@brickhouse/ui/utils';
import { Award } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import { SiteLink } from '@/components/layout';
import type { ResolvedLink } from '@/lib/content/resolved-values';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import { BUTTON_CLASSES } from '../utils/section-styles';

type HeroContentProps = PropsWithChildren<{
    title: string;
    subtitle: string;
    callToAction: ResolvedLink | undefined;
}>;

/** Centered hero text over a video or image: page title (H1), subtitle, body (children) and an award button. */
export const HeroContent = ({ title, subtitle, callToAction, children }: HeroContentProps) => {
    const cms = useCmsAttributes();

    return (
        <div className="relative z-20 container mx-auto text-center">
            {title && (
                <h1 className="text-2xl md:text-6xl font-bold text-site-accent mb-4" {...cms.field('title')}>
                    {title}
                </h1>
            )}
            {subtitle && (
                <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto" {...cms.field('subtitle')}>
                    {subtitle}
                </p>
            )}
            {children}
            {callToAction && (
                <div className={'flex items-center justify-center'}>
                    <SiteLink
                        href={callToAction.href}
                        external={callToAction.external}
                        className={cn(BUTTON_CLASSES, 'mx-auto inline-flex')}
                        {...cms.field('callToAction')}
                    >
                        <Award className="mr-2" />
                        <div>{callToAction.label}</div>
                    </SiteLink>
                </div>
            )}
        </div>
    );
};
