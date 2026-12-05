import type { ComponentType } from 'react';
import type { SectionProps } from '../types';
import type { SectionType } from '../utils/section-readers';
import { ArticleSection } from './article-section';
import { CallToActionSection } from './call-to-action-section';
import { CardGridSection } from './card-grid-section';
import { CheckListSection } from './check-list-section';
import { ContactDetailsSection } from './contact-details-section';
import { ContactFormSection } from './contact-form-section';
import { FaqSection } from './faq-section';
import { ImageCardSection } from './image-card-section';
import { ImageHeroSection } from './image-hero-section';
import { ImageListSection } from './image-list-section';
import { ImageTextSection } from './image-text-section';
import { PostListSection } from './post-list-section';
import { QuoteSection } from './quote-section';
import { RichTextSection } from './rich-text-section';
import { VideoHeroSection } from './video-hero-section';

/** One renderer per section type of section-types.json; the type check makes a missing renderer a build error. */
export const SECTION_COMPONENTS: Readonly<Record<SectionType, ComponentType<SectionProps>>> = {
    videoHero: VideoHeroSection,
    imageHero: ImageHeroSection,
    cardGrid: CardGridSection,
    checkList: CheckListSection,
    richText: RichTextSection,
    imageText: ImageTextSection,
    imageList: ImageListSection,
    imageCard: ImageCardSection,
    callToAction: CallToActionSection,
    faq: FaqSection,
    quote: QuoteSection,
    contactDetails: ContactDetailsSection,
    contactForm: ContactFormSection,
    article: ArticleSection,
    postList: PostListSection,
};
