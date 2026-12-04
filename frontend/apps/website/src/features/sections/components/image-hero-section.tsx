import type { SectionProps } from '../types';
import { readImageHero } from '../utils/section-readers';
import { ImageHeroBackground } from './image-hero-background';
import { ImageHeroSplit } from './image-hero-split';

export const ImageHeroSection = ({ section, position }: SectionProps) => {
    const hero = readImageHero(section.values);
    if (hero.layout === 'split') {
        return <ImageHeroSplit hero={hero} priority={position === 0} />;
    }

    return <ImageHeroBackground hero={hero} priority={position === 0} />;
};
