export interface paths {
    "/api/features": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the optional features.
         * @description Tells which optional features this installation has configured.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The features. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["FeaturesResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/preview-tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Issue a preview token.
         * @description Issues a 30-minute token that unlocks the Public API's draft preview endpoints.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The token. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PreviewTokenResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/translations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Translate texts with DeepL.
         * @description Translates up to 50 texts between two languages, keeping Markdown syntax. 404 when machine translation is not configured; 502 when DeepL fails.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["TranslationRequest"];
                    "text/json": components["schemas"]["TranslationRequest"];
                    "application/*+json": components["schemas"]["TranslationRequest"];
                };
            };
            responses: {
                /** @description The translations. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TranslationResponse"];
                    };
                };
                /** @description Invalid languages or too many texts. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description Machine translation is not configured. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description DeepL did not translate. */
                502: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/redirects": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the redirects.
         * @description Lists every redirect by old path, with its hit count.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The redirects. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RedirectResponse"][];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Add a redirect.
         * @description Adds a redirect. The old path may not be a live page or already be redirected; it may not loop.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RedirectRequest"];
                    "text/json": components["schemas"]["RedirectRequest"];
                    "application/*+json": components["schemas"]["RedirectRequest"];
                };
            };
            responses: {
                /** @description The redirect. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RedirectResponse"];
                    };
                };
                /** @description Invalid paths or status, a live page path, or a loop. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The old path is already redirected. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/redirects/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Change a redirect.
         * @description Changes the paths and status; an automatic redirect becomes a manual one.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["RedirectRequest"];
                    "text/json": components["schemas"]["RedirectRequest"];
                    "application/*+json": components["schemas"]["RedirectRequest"];
                };
            };
            responses: {
                /** @description The redirect. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RedirectResponse"];
                    };
                };
                /** @description Invalid paths or status, a live page path, or a loop. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No redirect with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The old path is already redirected. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        /**
         * Delete a redirect.
         * @description Deletes the redirect; the old path answers 404 again.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Redirect deleted. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": unknown;
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No redirect with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}/draft": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Save a page's draft.
         * @description Replaces the draft. Incomplete content is accepted with warnings; structural errors are refused with 400. A stale revision is refused with 409.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SaveDraftRequestOfPageDocument"];
                    "text/json": components["schemas"]["SaveDraftRequestOfPageDocument"];
                    "application/*+json": components["schemas"]["SaveDraftRequestOfPageDocument"];
                };
            };
            responses: {
                /** @description The draft was saved. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SaveDraftResponse"];
                    };
                };
                /** @description The document has structural errors. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["IssuesProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No page with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The draft changed since this revision. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Publish a page.
         * @description Publishes the draft as a new version. Requires every required field in the default language and unique addresses; a changed address gets a permanent redirect from the old one.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The published page. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PageDetailResponse"];
                    };
                };
                /** @description The draft cannot be published yet. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["IssuesProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No page with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}/discard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Discard a page's draft.
         * @description Replaces the draft with the published document.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The page with its draft reset. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PageDetailResponse"];
                    };
                };
                /** @description The page was never published. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No page with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}/schedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Schedule a page's publication.
         * @description Publishes the draft as it is at that moment, checked every minute; null cancels the schedule. The issues tell whether it could be published now.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["ScheduleRequest"];
                    "text/json": components["schemas"]["ScheduleRequest"];
                    "application/*+json": components["schemas"]["ScheduleRequest"];
                };
            };
            responses: {
                /** @description The page with its schedule. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PageDetailResponse"];
                    };
                };
                /** @description The moment is not in the future. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No page with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the pages.
         * @description Lists every page in order, then the posts, with its kind, a post's blog page and date, its draft's address per language, its publication status and schedule.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The pages. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PageSummaryResponse"][];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Create a page or a post.
         * @description Creates a blank, unpublished page with the title and address in the default language. A post (kind post) belongs to the blog page parentId and is dated today unless a date is given.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CreatePageRequest"];
                    "text/json": components["schemas"]["CreatePageRequest"];
                    "application/*+json": components["schemas"]["CreatePageRequest"];
                };
            };
            responses: {
                /** @description The new page. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PageDetailResponse"];
                    };
                };
                /** @description The title, address or blog page is invalid. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["IssuesProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a page.
         * @description Returns the page's draft and published documents, its revision and the draft's issues.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The page. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PageDetailResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No page with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /**
         * Delete a page.
         * @description Deletes the page, its versions and routes (never the home page, nor a blog page that still has posts). With redirectToPageId, every live address of the page redirects permanently to that page.
         */
        delete: {
            parameters: {
                query?: {
                    redirectToPageId?: string;
                };
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Page deleted. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": unknown;
                    };
                };
                /** @description The home page, a blog page with posts, or an invalid redirect target. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No page with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}/duplicate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Duplicate a page.
         * @description Copies the page's draft into a new, unpublished page with new section ids and free addresses.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The copy. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PageDetailResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No page with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/order": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Reorder the pages.
         * @description Puts the pages in the given order, which is also the order of the navigation. Posts are not in the page order.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["PageOrderRequest"];
                    "text/json": components["schemas"]["PageOrderRequest"];
                    "application/*+json": components["schemas"]["PageOrderRequest"];
                };
            };
            responses: {
                /** @description Pages reordered. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": unknown;
                    };
                };
                /** @description The list does not name every page (and no post) exactly once. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List a page's versions.
         * @description Lists every published version, newest first.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The versions. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VersionSummaryResponse"][];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}/versions/{number}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a page version.
         * @description Returns the document as it was published in this version.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    number: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The version. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VersionDetailResponseOfPageDocument"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No such version. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/pages/{id}/versions/{number}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restore a page version.
         * @description Copies the version into the draft; publishing it is a separate step.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                    number: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The page with the restored draft. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["PageDetailResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No such page or version. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the media library.
         * @description Lists media files newest first, optionally of one kind and matching a search in the file name or alt texts, each with its usage count.
         */
        get: {
            parameters: {
                query?: {
                    kind?: components["schemas"]["MediaKind"];
                    search?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The media files. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MediaResponse"][];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Upload a media file.
         * @description Uploads a JPEG, PNG or WebP image (≤ 20 MB) or an MP4 or WebM video (≤ 100 MB), recognised by its content. Images are auto-rotated, stripped of metadata and stored with WebP variants. Optional form fields alt.<language> set the default alt texts.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "multipart/form-data": {
                        file?: components["schemas"]["IFormFile"];
                    };
                };
            };
            responses: {
                /** @description The stored file. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MediaResponse"];
                    };
                };
                /** @description No file, an unsupported type, too large, or an unreadable image. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/media/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a media file.
         * @description Returns the file's details and everywhere it is used.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The media file. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MediaDetailResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No media file with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        /**
         * Update a media file's details.
         * @description Sets the file name, focal point and default alt texts. The stored files never change.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["UpdateMediaRequest"];
                    "text/json": components["schemas"]["UpdateMediaRequest"];
                    "application/*+json": components["schemas"]["UpdateMediaRequest"];
                };
            };
            responses: {
                /** @description The updated media file. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MediaResponse"];
                    };
                };
                /** @description Invalid name, focal point or alt texts. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No media file with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        /**
         * Delete a media file.
         * @description Deletes the file and its variants, unless a draft, a published document or the globals still use it.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Media file deleted. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": unknown;
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No media file with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The file is still used; the usages say where. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["MediaInUseProblemDetails"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/languages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the languages.
         * @description Lists every language, published or not, the default first, with how many content entries each has a value for.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The languages. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminLanguageResponse"][];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        /**
         * Add a language.
         * @description Adds an unpublished language. Its content falls back to the default language until it is translated.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["CreateLanguageRequest"];
                    "text/json": components["schemas"]["CreateLanguageRequest"];
                    "application/*+json": components["schemas"]["CreateLanguageRequest"];
                };
            };
            responses: {
                /** @description Language added. */
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminLanguageResponse"];
                    };
                };
                /** @description Invalid code or name. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description A language with this code already exists. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/languages/{code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Rename or (un)publish a language.
         * @description Sets the language's name and whether the site is published in it. The default language cannot be unpublished.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    code: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["UpdateLanguageRequest"];
                    "text/json": components["schemas"]["UpdateLanguageRequest"];
                    "application/*+json": components["schemas"]["UpdateLanguageRequest"];
                };
            };
            responses: {
                /** @description Language updated. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminLanguageResponse"];
                    };
                };
                /** @description Invalid name, or the default language would be unpublished. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No language with this code. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        /**
         * Delete a language.
         * @description Deletes the language and every translation in it. The default language cannot be deleted.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    code: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Language deleted. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": unknown;
                    };
                };
                /** @description The language is the default. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No language with this code. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/languages/{code}/default": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Make a language the default.
         * @description Makes the language the default, which also publishes it. The previous default stays published but loses its default status.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    code: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The new default language. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["AdminLanguageResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user lacks the role this action needs. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No language with this code. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/globals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the globals.
         * @description Returns the draft and published site-wide values, the revision and the draft's issues.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The globals. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GlobalsDetailResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/globals/draft": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Save the globals' draft.
         * @description Replaces the draft. Incomplete content is accepted with warnings; structural errors are refused with 400; a stale revision with 409.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SaveDraftRequestOfGlobalsDocument"];
                    "text/json": components["schemas"]["SaveDraftRequestOfGlobalsDocument"];
                    "application/*+json": components["schemas"]["SaveDraftRequestOfGlobalsDocument"];
                };
            };
            responses: {
                /** @description The draft was saved. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SaveDraftResponse"];
                    };
                };
                /** @description The document has structural errors. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["IssuesProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The draft changed since this revision. */
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/globals/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Publish the globals.
         * @description Publishes the draft as a new version; every required field needs a value in the default language.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The published globals. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GlobalsDetailResponse"];
                    };
                };
                /** @description The draft cannot be published yet. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["IssuesProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/globals/discard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Discard the globals' draft.
         * @description Replaces the draft with the published values.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The globals with the draft reset. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GlobalsDetailResponse"];
                    };
                };
                /** @description The globals were never published. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/globals/versions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the globals' versions.
         * @description Lists every published version of the globals, newest first.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The versions. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VersionSummaryResponse"][];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/globals/versions/{number}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a globals version.
         * @description Returns the globals as they were published in this version.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    number: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The version. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["VersionDetailResponseOfGlobalsDocument"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No such version. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/globals/versions/{number}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restore a globals version.
         * @description Copies the version into the draft; publishing it is a separate step.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    number: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The globals with the restored draft. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["GlobalsDetailResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No such version. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Export the site.
         * @description Downloads everything as one JSON file: languages, globals and pages (draft and published, in the seed's document format), redirects, and the media metadata with the URLs of every stored file.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The export file. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SiteExport"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "text/plain": components["schemas"]["ProblemDetails"];
                        "application/json": components["schemas"]["ProblemDetails"];
                        "text/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "text/plain": components["schemas"]["ProblemDetails"];
                        "application/json": components["schemas"]["ProblemDetails"];
                        "text/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the signed-in user.
         * @description Reports the signed-in user's subject, display name, email and content roles from the access token.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The signed-in user. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["CurrentUserResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/content-model": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the content model.
         * @description Returns the section library (section types, their fields, and the global fields) verbatim from section-types.json.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The section library. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["JsonObject"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "text/plain": components["schemas"]["ProblemDetails"];
                        "application/json": components["schemas"]["ProblemDetails"];
                        "text/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "text/plain": components["schemas"]["ProblemDetails"];
                        "application/json": components["schemas"]["ProblemDetails"];
                        "text/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List contact requests.
         * @description Lists contact requests newest first, optionally of one notification status; take is 50 by default and at most 200.
         */
        get: {
            parameters: {
                query?: {
                    status?: components["schemas"]["ContactRequestStatus"];
                    skip?: number;
                    take?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A page of requests and the total. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactRequestPage"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-requests/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Count pending and failed contact requests.
         * @description The counts behind the dashboard alert (shown when failed is above 0) and the retention period.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The counts. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactRequestsSummary"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-requests/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a contact request.
         * @description The request with its message, contact details and every delivery attempt, oldest first.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The request. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactRequestDetail"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No contact request with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        /**
         * Delete a contact request.
         * @description Deletes the request and its delivery attempts.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Deleted. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": unknown;
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No contact request with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-requests/{id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send the failed e-mails of a contact request again.
         * @description Queues every failed e-mail of the request (notification, automatic reply) again, due now, with a fresh retry schedule.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Queued. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": unknown;
                    };
                };
                /** @description Neither e-mail has failed (contact.retryNotAllowed). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No contact request with this id. */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-email-templates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the contact e-mail templates.
         * @description The notification (the built-in one while none is saved), one automatic reply per site language and the placeholders.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The templates. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactEmailTemplatesResponse"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-email-templates/notification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Save the notification template.
         * @description Saves the e-mail the site owner receives for every contact request. Activity contactEmail.updated.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SaveNotificationTemplateRequest"];
                    "text/json": components["schemas"]["SaveNotificationTemplateRequest"];
                    "application/*+json": components["schemas"]["SaveNotificationTemplateRequest"];
                };
            };
            responses: {
                /** @description The saved template. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactEmailTemplateResponse"];
                    };
                };
                /** @description contactEmail.subject.required|tooLong, contactEmail.html.required|tooLong or contactEmail.placeholder.unknown. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        /**
         * Reset the notification template.
         * @description Deletes the saved notification, so the built-in one applies again. Activity contactEmail.reset.
         */
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description Reset. */
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": unknown;
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-email-templates/auto-reply/{languageCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Save an automatic reply template.
         * @description Saves the automatic reply in one site language. Subject and HTML are required when enabled and validated whenever filled in. Activity contactEmail.updated.
         */
        put: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    languageCode: string;
                };
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["SaveAutoReplyTemplateRequest"];
                    "text/json": components["schemas"]["SaveAutoReplyTemplateRequest"];
                    "application/*+json": components["schemas"]["SaveAutoReplyTemplateRequest"];
                };
            };
            responses: {
                /** @description The saved template. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactEmailTemplateResponse"];
                    };
                };
                /** @description contactEmail.subject.required|tooLong, contactEmail.html.required|tooLong or contactEmail.placeholder.unknown. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description Not a site language (contactEmail.language.unknown). */
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-email-templates/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Preview a contact e-mail.
         * @description Renders the subject and HTML as given (not saved) with a sample message: Jan Peeters, jan.peeters@example.com, 0470 12 34 56, a two-line message, page /contact, language nl, now. Inline data images stay data URIs.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["PreviewContactEmailRequest"];
                    "text/json": components["schemas"]["PreviewContactEmailRequest"];
                    "application/*+json": components["schemas"]["PreviewContactEmailRequest"];
                };
            };
            responses: {
                /** @description The rendered subject and HTML. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactEmailPreviewResponse"];
                    };
                };
                /** @description An unknown placeholder (contactEmail.placeholder.unknown). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/contact-email-templates/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send a test e-mail.
         * @description Sends the saved template rendered with the sample message to the configured recipients (never to a visitor), now, and answers what the e-mail provider said. Activity contactEmail.tested.
         */
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody: {
                content: {
                    "application/json": components["schemas"]["TestContactEmailRequest"];
                    "text/json": components["schemas"]["TestContactEmailRequest"];
                    "application/*+json": components["schemas"]["TestContactEmailRequest"];
                };
            };
            responses: {
                /** @description The provider's answer; success may be false. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["TestContactEmailResponse"];
                    };
                };
                /** @description The automatic reply in this language is not saved (contactEmail.notSaved). */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user is not a content admin. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List recent activity.
         * @description Lists what editors, the seeder and the scheduler did, newest first (at most 200).
         */
        get: {
            parameters: {
                query?: {
                    limit?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The activity. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ActivityEntryResponse"][];
                    };
                };
                /** @description No access token was found or it has expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The user holds neither content role. */
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        ActivityEntryResponse: {
            /** Format: date-time */
            at: string;
            /** @description The editor's display name, seed or scheduler. */
            user: string;
            /** @description A stable dotted code such as page.published. */
            action: string;
            /** @description page, globals, media, redirect or contactRequest. */
            targetType: string;
            /** Format: uuid */
            targetId?: null | string;
            /** @description The target's label at the time. */
            targetLabel: string;
        };
        AdminLanguageResponse: {
            /** @description The language code, such as nl. */
            code: string;
            /** @description The language's native name. */
            name: string;
            /** @description Whether this is the default language: no URL prefix, the fallback for every missing translation. */
            isDefault: boolean;
            /** @description Whether the site is published in this language. */
            isPublished: boolean;
            /**
             * Format: int32
             * @description The number of pages whose draft has this language (an address and texts in it).
             */
            translatedCount: number;
            /**
             * Format: int32
             * @description The number of pages.
             */
            totalCount: number;
        };
        ContactAutoReplyDelivery: {
            /** @description pending, sent or failed. */
            status: components["schemas"]["ContactRequestStatus"];
            /**
             * Format: int32
             * @description Attempts so far, retries by an admin included.
             */
            attempts: number;
            /** @description What went wrong on the last failed attempt; null once sent. */
            lastError: null | string;
            /** Format: date-time */
            sentAt: null | string;
            /**
             * Format: date-time
             * @description When a pending reply is tried next; null when sent or failed.
             */
            nextAttemptAt: null | string;
        };
        ContactDeliveryAttempt: {
            /** @description notification (to the site owner) or autoReply (to the visitor). */
            kind: components["schemas"]["ContactEmailKind"];
            /** Format: date-time */
            at: string;
            success: boolean;
            /**
             * Format: int32
             * @description The provider's HTTP status; null on a timeout or network error.
             */
            statusCode: number | null;
            /** @description The provider's answer or the error, with the visitor's details redacted; at most 2000 characters. */
            responseText: null | string;
            /** Format: int32 */
            durationMs: number;
            /** @description none, transient (retried) or permanent (failed at once). */
            errorKind: components["schemas"]["ContactDeliveryErrorKind"];
        };
        /** @enum {unknown} */
        ContactDeliveryErrorKind: "none" | "transient" | "permanent";
        /** @enum {unknown} */
        ContactEmailKind: "notification" | "autoReply";
        ContactEmailPreviewResponse: {
            subject: string;
            /** @description The rendered HTML; inline data images stay data URIs. */
            html: string;
        };
        ContactEmailTemplateResponse: {
            kind: components["schemas"]["ContactEmailKind"];
            /** @description The automatic reply's language; null for the notification. */
            languageCode: null | string;
            /** @description Always true for the notification. */
            enabled: boolean;
            subject: string;
            html: string;
            /** @description True only for the built-in notification, which applies while none is saved. */
            isDefault: boolean;
            /** Format: date-time */
            updatedAt: null | string;
            updatedBy: null | string;
        };
        ContactEmailTemplatesResponse: {
            /** @description The placeholder names, such as name; write them as {{name}} (whitespace inside the braces is allowed). */
            placeholders: string[];
            notification: components["schemas"]["ContactEmailTemplateResponse"];
            /** @description One automatic reply per site language, in language order (the default first). */
            autoReplies: components["schemas"]["ContactEmailTemplateResponse"][];
        };
        ContactRequestDetail: {
            phone: null | string;
            message: string;
            language: string;
            pagePath: string;
            autoReply: null | components["schemas"]["ContactAutoReplyDelivery"];
            /** @description Every attempt at either e-mail, oldest first. */
            deliveryAttempts: components["schemas"]["ContactDeliveryAttempt"][];
            /** Format: uuid */
            id: string;
            /** Format: date-time */
            createdAt: string;
            name: string;
            email: string;
            /** @description The notification to the site owner: pending, sent or failed. */
            status: components["schemas"]["ContactRequestStatus"];
            /**
             * Format: int32
             * @description Notification attempts so far, retries by an admin included.
             */
            attempts: number;
            /** @description What went wrong on the notification's last failed attempt; null once sent. */
            lastError: null | string;
            /** Format: date-time */
            sentAt: null | string;
            /**
             * Format: date-time
             * @description When a pending notification is tried next; null when sent or failed.
             */
            nextAttemptAt: null | string;
            autoReplyStatus: null | components["schemas"]["ContactRequestStatus"];
        };
        ContactRequestPage: {
            /**
             * Format: int32
             * @description How many requests match the filter in total.
             */
            total: number;
            items: components["schemas"]["ContactRequestSummary"][];
        };
        ContactRequestsSummary: {
            /** Format: int32 */
            pending: number;
            /**
             * Format: int32
             * @description Requests whose notification needs an admin: show an alert when above 0.
             */
            failed: number;
            /**
             * Format: int32
             * @description Requests older than this many days are deleted automatically.
             */
            retentionDays: number;
        };
        /** @enum {unknown} */
        ContactRequestStatus: "pending" | "sent" | "failed";
        ContactRequestSummary: {
            /** Format: uuid */
            id: string;
            /** Format: date-time */
            createdAt: string;
            name: string;
            email: string;
            /** @description The notification to the site owner: pending, sent or failed. */
            status: components["schemas"]["ContactRequestStatus"];
            /**
             * Format: int32
             * @description Notification attempts so far, retries by an admin included.
             */
            attempts: number;
            /** @description What went wrong on the notification's last failed attempt; null once sent. */
            lastError: null | string;
            /** Format: date-time */
            sentAt: null | string;
            /**
             * Format: date-time
             * @description When a pending notification is tried next; null when sent or failed.
             */
            nextAttemptAt: null | string;
            autoReplyStatus: null | components["schemas"]["ContactRequestStatus"];
        };
        CreateLanguageRequest: {
            /** @description A lowercase ISO 639 code with an optional uppercase region, such as fr or nl-BE. It cannot change later. */
            code: string;
            /** @description The language's native name, such as Français. At most 100 characters. */
            name: string;
        };
        CreatePageRequest: {
            /** @description The page title in the default language; it becomes the navigation label and the meta title. */
            title: null | string;
            /** @description The address in the default language, such as 'over-ons'. Derived from the title when empty. */
            slug?: null | string;
            kind?: null | components["schemas"]["PageKind"];
            /**
             * Format: uuid
             * @description A post's blog page: a page that is neither the home page nor a post. Must be empty for a page.
             */
            parentId?: null | string;
            /**
             * Format: date
             * @description A post's date (YYYY-MM-DD); today when empty. Ignored for a page.
             */
            date?: null | string;
        };
        CurrentUserResponse: {
            /** @description The token's subject (sub): the user's stable Keycloak identifier. */
            subject: string;
            /** @description The user's display name, falling back to the user name. */
            name: string;
            /** @description The user's email address, when the token carries one. */
            email?: null | string;
            /** @description The content roles the user holds: content-editor and/or content-admin. */
            roles: string[];
        };
        DocumentExportOfGlobalsDocument: {
            draft: null | components["schemas"]["GlobalsDocument"];
            published: null | components["schemas"]["GlobalsDocument"];
            /** Format: int32 */
            revision: number;
            /** Format: date-time */
            publishedAt: null | string;
            publishedBy: null | string;
        };
        DocumentExportOfPageDocument: {
            draft: null | components["schemas"]["PageDocument"];
            published: null | components["schemas"]["PageDocument"];
            /** Format: int32 */
            revision: number;
            /** Format: date-time */
            publishedAt: null | string;
            publishedBy: null | string;
        };
        FeaturesResponse: {
            /** @description Whether machine translation (DeepL) is configured. */
            machineTranslation: boolean;
        };
        GlobalsDetailResponse: {
            /**
             * Format: int32
             * @description The draft's revision; send it with the next draft save.
             */
            revision: number;
            status: components["schemas"]["PublicationStatus"];
            draft: components["schemas"]["GlobalsDocument"];
            published?: null | components["schemas"]["GlobalsDocument"];
            /** @description The draft's issues: warnings while editing, and what would block publication. */
            issues: components["schemas"]["Issue"][];
            /** Format: date-time */
            draftUpdatedAt: string;
            draftUpdatedBy: string;
            /** Format: date-time */
            publishedAt?: null | string;
            publishedBy?: null | string;
        };
        GlobalsDocument: {
            values?: components["schemas"]["JsonElement"];
        };
        /** Format: binary */
        IFormFile: string;
        ImageReference: {
            /** Format: uuid */
            mediaId: string;
            alt: null | string;
        };
        Issue: {
            severity: components["schemas"]["IssueSeverity"];
            code: string;
            message: string;
            path: string;
        };
        /** @enum {unknown} */
        IssueSeverity: "error" | "warning";
        IssuesProblemDetails: {
            type?: null | string;
            title?: null | string;
            /** Format: int32 */
            status?: number | null;
            detail?: null | string;
            instance?: null | string;
            /** @description Every issue: errors block the change, warnings do not. */
            issues: components["schemas"]["Issue"][];
        };
        JsonElement: unknown;
        JsonObject: Record<string, never>;
        LanguageExport: {
            code: string;
            name: string;
            isDefault: boolean;
            isPublished: boolean;
        };
        MediaDetailResponse: {
            usages: components["schemas"]["MediaUsageResponse"][];
            /** Format: uuid */
            id: string;
            kind: components["schemas"]["MediaKind"];
            fileName: string;
            contentType: string;
            /**
             * Format: int64
             * @description The stored original's size in bytes.
             */
            size: number;
            /** Format: int32 */
            width?: number | null;
            /** Format: int32 */
            height?: number | null;
            /**
             * Format: double
             * @description The focal point, 0–1 from the left.
             */
            focalX: number;
            /**
             * Format: double
             * @description The focal point, 0–1 from the top.
             */
            focalY: number;
            /** @description The widths of the WebP variants; empty for a video. */
            widths: number[];
            /** @description The default alt text per language code. */
            alt: {
                [key: string]: string;
            };
            /** @description The widest WebP variant of an image, or the video file. */
            url: string;
            srcset?: null | string;
            /** @description A small WebP (640 or narrower) for lists and pickers; null for a video. */
            thumbnailUrl?: null | string;
            /** Format: date-time */
            createdAt: string;
            createdBy: string;
            /**
             * Format: int32
             * @description Where the file is used: drafts, published documents and the globals.
             */
            usageCount: number;
        };
        MediaExport: {
            /** Format: uuid */
            id: string;
            kind: components["schemas"]["MediaKind"];
            fileName: string;
            contentType: string;
            /** Format: int64 */
            size: number;
            /** Format: int32 */
            width: number | null;
            /** Format: int32 */
            height: number | null;
            /** Format: double */
            focalX: number;
            /** Format: double */
            focalY: number;
            alt: {
                [key: string]: string;
            };
            url: string;
            files: string[];
        };
        MediaInUseProblemDetails: {
            type?: null | string;
            title?: null | string;
            /** Format: int32 */
            status?: number | null;
            detail?: null | string;
            instance?: null | string;
            /** @description Where the file is still used. */
            usages: components["schemas"]["MediaUsageResponse"][];
        };
        /** @enum {unknown} */
        MediaKind: "image" | "video";
        MediaResponse: {
            /** Format: uuid */
            id: string;
            kind: components["schemas"]["MediaKind"];
            fileName: string;
            contentType: string;
            /**
             * Format: int64
             * @description The stored original's size in bytes.
             */
            size: number;
            /** Format: int32 */
            width?: number | null;
            /** Format: int32 */
            height?: number | null;
            /**
             * Format: double
             * @description The focal point, 0–1 from the left.
             */
            focalX: number;
            /**
             * Format: double
             * @description The focal point, 0–1 from the top.
             */
            focalY: number;
            /** @description The widths of the WebP variants; empty for a video. */
            widths: number[];
            /** @description The default alt text per language code. */
            alt: {
                [key: string]: string;
            };
            /** @description The widest WebP variant of an image, or the video file. */
            url: string;
            srcset?: null | string;
            /** @description A small WebP (640 or narrower) for lists and pickers; null for a video. */
            thumbnailUrl?: null | string;
            /** Format: date-time */
            createdAt: string;
            createdBy: string;
            /**
             * Format: int32
             * @description Where the file is used: drafts, published documents and the globals.
             */
            usageCount: number;
        };
        MediaUsageResponse: {
            /** @description page or globals. */
            targetType: string;
            /** Format: uuid */
            targetId?: null | string;
            targetLabel: string;
            /** Format: uuid */
            sectionId?: null | string;
            sectionLabel?: null | string;
            /** @description The field, such as image, videos.video or ogImage. */
            field: string;
            /** @description draft or published. */
            document: string;
        };
        PageDetailResponse: {
            /** Format: uuid */
            id: string;
            isHome: boolean;
            /** @description page or post. */
            kind: components["schemas"]["PageKind"];
            /**
             * Format: uuid
             * @description A post's blog page; null for a page.
             */
            parentId?: null | string;
            /** Format: int32 */
            sortOrder: number;
            /**
             * Format: int32
             * @description The draft's revision; send it with the next draft save.
             */
            revision: number;
            status: components["schemas"]["PublicationStatus"];
            draft: components["schemas"]["PageDocument"];
            published?: null | components["schemas"]["PageDocument"];
            /** @description The draft's issues: warnings while editing, and what would block publication. */
            issues: components["schemas"]["Issue"][];
            /** Format: date-time */
            draftUpdatedAt: string;
            draftUpdatedBy: string;
            /** Format: date-time */
            publishedAt?: null | string;
            publishedBy?: null | string;
            /** Format: date-time */
            scheduledPublishAt?: null | string;
        };
        PageDocument: {
            showInNavigation?: boolean;
            post?: null | components["schemas"]["PostMetadata"];
            localized?: {
                [key: string]: components["schemas"]["PageLocalization"];
            };
            sections?: components["schemas"]["Section"][];
        };
        PageExport: {
            /** Format: uuid */
            id: string;
            isHome: boolean;
            kind: components["schemas"]["PageKind"];
            /** Format: uuid */
            parentId: null | string;
            /** Format: int32 */
            sortOrder: number;
            document: components["schemas"]["DocumentExportOfPageDocument"];
        };
        /** @enum {unknown} */
        PageKind: "page" | "post";
        PageLocalization: {
            slug?: string;
            navigationLabel?: null | string;
            metaTitle?: null | string;
            metaDescription?: null | string;
            focusKeyphrase?: null | string;
            ogImage?: null | components["schemas"]["ImageReference"];
            excerpt?: null | string;
            noIndex?: boolean;
            published?: boolean;
        };
        PageLocalizedSummary: {
            slug: string;
            navigationLabel?: null | string;
            published: boolean;
        };
        PageOrderRequest: {
            /** @description Every page id exactly once (posts excluded), in the new order. */
            pageIds: string[];
        };
        PageSummaryResponse: {
            /** Format: uuid */
            id: string;
            isHome: boolean;
            /** @description page or post. */
            kind: components["schemas"]["PageKind"];
            /**
             * Format: uuid
             * @description A post's blog page; null for a page.
             */
            parentId?: null | string;
            /**
             * Format: int32
             * @description The page order; 0 for posts, which are ordered by their date.
             */
            sortOrder: number;
            showInNavigation: boolean;
            post?: null | components["schemas"]["PostMetadata"];
            /** @description The draft's address, navigation label and published flag per language code. */
            localized: {
                [key: string]: components["schemas"]["PageLocalizedSummary"];
            };
            /** @description draft (never published), published (live as drafted) or changed (live, with unpublished changes). */
            status: components["schemas"]["PublicationStatus"];
            /** Format: date-time */
            draftUpdatedAt: string;
            draftUpdatedBy: string;
            /** Format: date-time */
            publishedAt?: null | string;
            publishedBy?: null | string;
            /** Format: date-time */
            scheduledPublishAt?: null | string;
        };
        PostMetadata: {
            /** Format: date */
            date: null | string;
            coverImage: null | components["schemas"]["ImageReference"];
        };
        PreviewContactEmailRequest: {
            kind: components["schemas"]["ContactEmailKind"];
            subject: null | string;
            html: null | string;
        };
        PreviewTokenResponse: {
            /** @description Send as X-Preview-Token to the Public API's preview endpoints. */
            token: string;
            /** Format: date-time */
            expiresAt: string;
        };
        ProblemDetails: {
            type?: null | string;
            title?: null | string;
            /** Format: int32 */
            status?: number | null;
            detail?: null | string;
            instance?: null | string;
        };
        /** @enum {unknown} */
        PublicationStatus: "draft" | "published" | "changed";
        RedirectExport: {
            fromPath: string;
            toPath: string;
            /** Format: int32 */
            statusCode: number;
            automatic: boolean;
        };
        RedirectRequest: {
            /** @description The old path, such as /oude-pagina; normalised (lowercase, no query or trailing slash). */
            fromPath: null | string;
            /** @description Where it goes, such as /nieuwe-pagina. */
            toPath: null | string;
            /**
             * Format: int32
             * @description 301 (permanent) or 302 (temporary).
             */
            statusCode?: number;
        };
        RedirectResponse: {
            /** Format: uuid */
            id: string;
            fromPath: string;
            toPath: string;
            /** Format: int32 */
            statusCode: number;
            /** @description Created when a published page's address changed or a page was deleted with a replacement. */
            automatic: boolean;
            /** Format: date-time */
            createdAt: string;
            createdBy: string;
            /** Format: int64 */
            hitCount: number;
            /** Format: date-time */
            lastHitAt?: null | string;
        };
        SaveAutoReplyTemplateRequest: {
            enabled: boolean;
            /** @description Required when enabled; validated whenever it is filled in. */
            subject: null | string;
            /** @description Required when enabled; validated whenever it is filled in. */
            html: null | string;
        };
        SaveDraftRequestOfGlobalsDocument: {
            /**
             * Format: int32
             * @description The revision the editor's copy is based on; a stale revision is refused with 409.
             */
            revision: number;
            document: null | components["schemas"]["GlobalsDocument"];
        };
        SaveDraftRequestOfPageDocument: {
            /**
             * Format: int32
             * @description The revision the editor's copy is based on; a stale revision is refused with 409.
             */
            revision: number;
            document: null | components["schemas"]["PageDocument"];
        };
        SaveDraftResponse: {
            /**
             * Format: int32
             * @description The new revision; send it with the next save.
             */
            revision: number;
            /**
             * Format: date-time
             * @description When the draft was saved (UTC).
             */
            updatedAt: string;
            /** @description Warnings about incomplete content; a saved draft has no errors. */
            issues: components["schemas"]["Issue"][];
        };
        SaveNotificationTemplateRequest: {
            /** @description 1–200 characters; may use placeholders. */
            subject: null | string;
            /** @description 1–200 000 characters of HTML; may use placeholders. Not sanitised. */
            html: null | string;
        };
        ScheduleRequest: {
            /**
             * Format: date-time
             * @description When to publish the draft (UTC, in the future), or null to cancel the schedule.
             */
            publishAt?: null | string;
        };
        Section: {
            /** Format: uuid */
            id?: string;
            type?: string;
            hidden?: boolean;
            values?: components["schemas"]["JsonElement"];
        };
        SiteExport: {
            /** Format: int32 */
            formatVersion: number;
            /** Format: date-time */
            exportedAt: string;
            languages: components["schemas"]["LanguageExport"][];
            globals: null | components["schemas"]["DocumentExportOfGlobalsDocument"];
            pages: components["schemas"]["PageExport"][];
            redirects: components["schemas"]["RedirectExport"][];
            media: components["schemas"]["MediaExport"][];
        };
        TestContactEmailRequest: {
            kind: components["schemas"]["ContactEmailKind"];
            /** @description The automatic reply's language; ignored for the notification. */
            languageCode?: null | string;
        };
        TestContactEmailResponse: {
            success: boolean;
            /**
             * Format: int32
             * @description The provider's HTTP status; null when it did not answer or the Log sender is configured.
             */
            statusCode: number | null;
            responseText: null | string;
        };
        /** @enum {unknown} */
        TextFormat: "text" | "markdown";
        TranslationRequest: {
            sourceLanguage: string;
            targetLanguage: string;
            format?: components["schemas"]["TextFormat"];
            /** @description At most 50 texts. */
            texts: string[];
        };
        TranslationResponse: {
            /** @description The translations, in the order of the texts. */
            texts: string[];
        };
        UpdateLanguageRequest: {
            /** @description The language's native name. At most 100 characters. */
            name: string;
            /** @description Whether the site is published in this language. The default language is always published. */
            isPublished: boolean;
        };
        UpdateMediaRequest: {
            fileName: string;
            /** Format: double */
            focalX: number;
            /** Format: double */
            focalY: number;
            /** @description The default alt text per language code; an empty text removes it. */
            alt?: {
                [key: string]: string;
            };
        };
        ValidationProblemDetails: {
            type?: null | string;
            title?: null | string;
            /** Format: int32 */
            status?: number | null;
            detail?: null | string;
            instance?: null | string;
            errors?: {
                [key: string]: string[];
            };
        };
        VersionDetailResponseOfGlobalsDocument: {
            /** Format: int32 */
            number: number;
            /** Format: date-time */
            publishedAt: string;
            publishedBy: string;
            document: null | components["schemas"]["GlobalsDocument"];
        };
        VersionDetailResponseOfPageDocument: {
            /** Format: int32 */
            number: number;
            /** Format: date-time */
            publishedAt: string;
            publishedBy: string;
            document: null | components["schemas"]["PageDocument"];
        };
        VersionSummaryResponse: {
            /** Format: int32 */
            number: number;
            /** Format: date-time */
            publishedAt: string;
            publishedBy: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
