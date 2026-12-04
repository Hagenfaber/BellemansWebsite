import { useState } from 'react';
import { LoadingBlock, QueryErrorMessage } from '@/components/feedback';
import { useContentModelQuery } from '@/features/content-model/api';
import { useFeaturesQuery } from '@/features/editor/api';
import { useLanguagesQuery } from '@/features/languages/api';
import { usePagesQuery } from '@/features/pages/api';
import { pageTitle } from '@/features/pages/utils';
import { useGlobalsQuery } from '../api/use-globals-query';
import type { GlobalsDetail } from '../types';
import type { GlobalsScreen } from '../utils/globals-screens';
import { GLOBALS_TEXT } from '../utils/globals-text';
import { GlobalsEditor } from './globals-editor';

type GlobalsScreenPageProps = { screen: GlobalsScreen };

/** Loads the globals, the section library, languages and pages (for links), then starts the editor once. */
export const GlobalsScreenPage = ({ screen }: GlobalsScreenPageProps) => {
    const globals = useGlobalsQuery();
    const model = useContentModelQuery();
    const languages = useLanguagesQuery();
    const pages = usePagesQuery();
    const features = useFeaturesQuery();
    const [initial, setInitial] = useState<GlobalsDetail>();
    if (!initial && globals.data && globals.isFetchedAfterMount) {
        setInitial(globals.data);
    }

    const error = globals.error ?? model.error ?? languages.error ?? pages.error;
    if (error) {
        return (
            <QueryErrorMessage error={error} message={GLOBALS_TEXT.loadFailed} onRetry={() => void globals.refetch()} />
        );
    }

    if (!initial || !model.data || !languages.data || !pages.data) {
        return <LoadingBlock rows={6} />;
    }

    const defaultLanguage = languages.data.find((language) => language.isDefault)?.code ?? '';

    return (
        <GlobalsEditor
            key={screen}
            screen={screen}
            initial={initial}
            model={model.data}
            languages={languages.data}
            pageOptions={pages.data.map((page) => ({ id: page.id, label: pageTitle(page, defaultLanguage) }))}
            machineTranslation={features.data?.machineTranslation === true}
        />
    );
};
