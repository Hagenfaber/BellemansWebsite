import { ContactForm } from '@/features/contact/components';
import type { SectionProps } from '../types';
import { readContactForm } from '../utils/section-readers';

export const ContactFormSection = ({ section }: SectionProps) => (
    <ContactForm texts={readContactForm(section.values)} />
);
