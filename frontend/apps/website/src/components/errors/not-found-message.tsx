import { SiteLink } from '@/components/layout';
import { languageHomePath } from '@/lib/site/paths';
import { useSite } from '@/lib/site/site-context';

export const NotFoundMessage = () => {
    const { site, globals } = useSite();

    return (
        <section className="py-20 px-4 bg-white">
            <div className="container mx-auto text-center">
                <h1 className="text-3xl font-bold text-site-text mb-6">{globals.notFoundTitle}</h1>
                <p className="text-lg text-site-text mb-12">{globals.notFoundDescription}</p>
                <div className="flex justify-center">
                    <SiteLink
                        href={languageHomePath(site.language, site.defaultLanguage)}
                        className="bg-site-accent text-site-primary font-bold py-3 px-8 rounded-full hover:bg-site-accent-hover transition duration-300"
                    >
                        {globals.notFoundBackHome}
                    </SiteLink>
                </div>
            </div>
        </section>
    );
};
