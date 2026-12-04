import { useCmsAttributes } from '@/lib/preview/use-cms-attributes';
import type { SectionProps } from '../types';
import { readCallToAction } from '../utils/section-readers';
import { SectionButton } from './section-button';

export const CallToActionSection = ({ section }: SectionProps) => {
    const cta = readCallToAction(section.values);
    const cms = useCmsAttributes();

    return (
        <section className="py-20 px-4 bg-site-primary text-white">
            <div className="container mx-auto text-center">
                <h2 className="text-3xl font-bold mb-8" {...cms.field('title')}>
                    {cta.title}
                </h2>
                {cta.description && (
                    <p className="text-xl mb-12 max-w-3xl mx-auto" {...cms.field('description')}>
                        {cta.description}
                    </p>
                )}
                {cta.topics.length > 0 && (
                    <div className="text-xl mb-12 max-w-3xl mx-auto flex" {...cms.field('topics')}>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-2 w-full pl-6">
                            {cta.topics.map((topic) => (
                                <li key={topic.id} className="text-left list-disc" {...cms.item(topic.id)}>
                                    {topic.text}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
                {cta.links.length > 0 && (
                    <div className={'flex justify-center items-center gap-2 flex-col md:flex-row'}>
                        {cta.links.map((item) => (
                            <SectionButton key={item.id} link={item.link} cmsAttributes={cms.item(item.id)} />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};
