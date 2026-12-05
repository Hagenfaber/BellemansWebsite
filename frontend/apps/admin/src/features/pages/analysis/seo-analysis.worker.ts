import type { SeoWorkerRequest, SeoWorkerResponse } from './analysis-types';
import { analyzePage } from './analyze-page';

// Runs Yoast's analysis off the main thread: the language data and the assessments are heavy, and the
// editor should stay responsive while someone types. The page ignores answers to outdated requests.
// The admin compiles against the DOM library, not the worker one; this is the part of the worker scope used.
type WorkerScope = {
    onmessage: ((event: MessageEvent<SeoWorkerRequest>) => void) | null;
    postMessage: (message: SeoWorkerResponse) => void;
};

const scope = self as unknown as WorkerScope;

scope.onmessage = (event) => {
    const { id, request } = event.data;
    let response: SeoWorkerResponse;
    try {
        response = { id, analysis: analyzePage(request) };
    } catch (error) {
        response = { id, error: error instanceof Error ? error.message : String(error) };
    }

    scope.postMessage(response);
};
