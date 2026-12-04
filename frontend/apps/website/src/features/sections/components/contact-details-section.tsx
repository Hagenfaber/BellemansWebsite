import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { RichText } from '@/components/content';
import { toMailtoHref, toTelephoneHref } from '@/features/contact/utils';
import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import { useSite } from '@/lib/site/site-context';
import type { SectionProps } from '../types';
import { readContactDetails } from '../utils/section-readers';
import { ContactDetail } from './contact-detail';

/** Title and text with the practice's contact details; the details themselves come from the globals. */
export const ContactDetailsSection = ({ section }: SectionProps) => {
    const details = readContactDetails(section.values);
    const { globals } = useSite();
    const cms = useCmsAttributes();
    const Heading = details.pageTitle ? 'h1' : 'h2';

    return (
        <section className="py-16 px-4 bg-site-primary text-white">
            <div className="container mx-auto text-center">
                <Heading className="text-4xl md:text-5xl font-bold text-site-accent mb-6" {...cms.field('title')}>
                    {details.title}
                </Heading>
                {details.description && (
                    <p className="text-xl mb-12 max-w-2xl mx-auto" {...cms.field('description')}>
                        {details.description}
                    </p>
                )}

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
                    {globals.contactEmail && (
                        <ContactDetail icon={Mail} label={details.emailLabel}>
                            <a href={toMailtoHref(globals.contactEmail)} className="text-site-muted">
                                {globals.contactEmail}
                            </a>
                        </ContactDetail>
                    )}

                    {globals.contactPhone && (
                        <ContactDetail icon={Phone} label={details.phoneLabel}>
                            <a href={toTelephoneHref(globals.contactPhone)} className="text-site-muted">
                                {globals.contactPhone}
                            </a>
                        </ContactDetail>
                    )}

                    {globals.contactLocations && (
                        <ContactDetail icon={MapPin} label={details.locationsLabel}>
                            <div className="text-site-muted text-sm">
                                <RichText text={globals.contactLocations} />
                            </div>
                        </ContactDetail>
                    )}

                    {globals.openingHours && (
                        <ContactDetail icon={Clock} label={details.hoursLabel}>
                            <p className="text-site-muted">{globals.openingHours}</p>
                        </ContactDetail>
                    )}
                </div>
            </div>
        </section>
    );
};
