import { useEffect, useRef, useState } from 'react';
import { useDebouncedValue } from '@/features/media/hooks';
import type { SeoAnalysis, SeoAnalysisRequest, SeoWorkerRequest, SeoWorkerResponse } from '../analysis';

/** Typing pauses this long before the page is analysed again. */
const ANALYSIS_DELAY_MS = 500;

export type SeoAnalysisState = {
    status: 'pending' | 'ready' | 'failed';
    /** The latest finished analysis; kept while a newer one runs, so the list does not flicker. */
    analysis?: SeoAnalysis;
};

/**
 * Yoast's analysis of `request` in a Web Worker, started when the component mounts (the SEO tab) and
 * stopped when it unmounts. Requests are debounced; an answer to an outdated request is ignored.
 */
export const useSeoAnalysis = (request: SeoAnalysisRequest): SeoAnalysisState => {
    const worker = useRef<Worker | null>(null);
    const latestId = useRef(0);
    const [state, setState] = useState<SeoAnalysisState>({ status: 'pending' });
    const key = JSON.stringify(request);
    const settledKey = useDebouncedValue(key, ANALYSIS_DELAY_MS);

    useEffect(() => {
        const instance = new Worker(new URL('../analysis/seo-analysis.worker.ts', import.meta.url), {
            type: 'module',
        });
        instance.onmessage = (event: MessageEvent<SeoWorkerResponse>) => {
            const response = event.data;
            if (response.id !== latestId.current) {
                return;
            }

            setState((previous) =>
                'analysis' in response
                    ? { status: 'ready', analysis: response.analysis }
                    : { status: 'failed', analysis: previous.analysis },
            );
        };
        instance.onerror = () => setState((previous) => ({ status: 'failed', analysis: previous.analysis }));
        worker.current = instance;
        return () => {
            instance.terminate();
            worker.current = null;
        };
    }, []);

    useEffect(() => {
        latestId.current += 1;
        const message: SeoWorkerRequest = { id: latestId.current, request: JSON.parse(settledKey) };
        setState((previous) => ({ ...previous, status: 'pending' }));
        worker.current?.postMessage(message);
    }, [settledKey]);

    return key === settledKey ? state : { ...state, status: 'pending' };
};
