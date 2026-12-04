import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';

/**
 * A language change can move the default or drop a language's translations, so the language list,
 * every page and the globals are refreshed.
 */
export const invalidateLanguageReads = (queryClient: QueryClient): Promise<unknown> =>
    Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.languages.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.pages.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.globals.all }),
    ]);
