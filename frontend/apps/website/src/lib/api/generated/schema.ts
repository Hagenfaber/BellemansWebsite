export interface paths {
    "/api/preview/site/{languageCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the draft site chrome in a language.
         * @description As GET /api/site/{languageCode}, from the draft globals and pages, for every language.
         */
        get: {
            parameters: {
                query?: never;
                header?: {
                    "X-Preview-Token"?: string;
                };
                path: {
                    languageCode: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The draft site. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SiteResponse"];
                    };
                };
                /** @description The X-Preview-Token header is missing, invalid or expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The language is unknown. */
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
    "/api/preview/routes/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Resolve a site path in the draft site.
         * @description As GET /api/routes/resolve, from the draft documents; unpublished pages are included and redirects are not applied.
         */
        get: {
            parameters: {
                query?: {
                    path?: string;
                };
                header?: {
                    "X-Preview-Token"?: string;
                };
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A page or a redirect. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RouteResolution"];
                    };
                };
                /** @description The X-Preview-Token header is missing, invalid or expired. */
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description No page at this path. */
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
    "/api/site/{languageCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the site chrome in a language.
         * @description Returns the published languages, the globals resolved for the language and the navigation. An unknown or unpublished language is a 404.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    languageCode: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The site. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SiteResponse"];
                    };
                };
                /** @description The language is unknown or not published. */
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
    "/api/site/{languageCode}/feed": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the posts feed of a language.
         * @description Returns the live posts of the language, newest first (at most 50), with the site's name and description, for the website's RSS feed. An unknown or unpublished language is a 404.
         */
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    languageCode: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description The feed. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["FeedResponse"];
                    };
                };
                /** @description The language is unknown or not published. */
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
    "/api/routes/resolve": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Resolve a site path.
         * @description Resolves a site-relative path to a published page in a language, or to a redirect (a prefix equal to the default language, or the redirect table). Anything else is a 404.
         */
        get: {
            parameters: {
                query?: {
                    path?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                /** @description A page or a redirect. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["RouteResolution"];
                    };
                };
                /** @description No page or redirect at this path. */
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
    "/api/sitemap": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get the sitemap.
         * @description Lists every published page, then every published post, with its indexable paths per language.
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
                /** @description The sitemap. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["SitemapResponse"];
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
    "/api/languages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List the published languages.
         * @description Lists the languages the site is published in: the default language first, then the others by name.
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
                /** @description The published languages. */
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["LanguageResponse"][];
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
        get?: never;
        put?: never;
        /**
         * Submit a contact request.
         * @description Stores the contact form as a pending request and answers 202; the site owner is emailed shortly after, with retries. Rate-limited per visitor; never cached.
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
                    "application/json": components["schemas"]["ContactRequestBody"];
                    "text/json": components["schemas"]["ContactRequestBody"];
                    "application/*+json": components["schemas"]["ContactRequestBody"];
                };
            };
            responses: {
                /** @description Stored; it is delivered shortly. */
                202: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ContactRequestAccepted"];
                    };
                };
                /** @description Invalid fields; validationKeys holds contact.<field>.<required|invalid|tooLong> keys. */
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ValidationProblemDetails"];
                    };
                };
                /** @description Too many contact requests from this visitor; see Retry-After. */
                429: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": components["schemas"]["ProblemDetails"];
                    };
                };
                /** @description The database is unavailable; nothing was stored. */
                503: {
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
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        Alternate: {
            language: string;
            href: string;
        };
        ContactRequestAccepted: {
            /**
             * Format: uuid
             * @description The stored request's id, for support questions.
             */
            id: string;
        };
        ContactRequestBody: {
            /** @description The visitor's name, 1 to 200 characters. */
            name: null | string;
            /** @description The visitor's email address, at most 320 characters; the notification's Reply-To. */
            email: null | string;
            /** @description Optional phone number, at most 50 characters; blank means none. */
            phone?: null | string;
            /** @description The message, 1 to 5000 characters. */
            message: null | string;
            /** @description The code of the language the visitor read the site in, such as nl. */
            language: null | string;
            /** @description The path of the page the form was on, such as /contact. */
            pagePath: null | string;
            /** @description Honeypot: hidden from people and left empty by them. A filled-in value is answered 202 and dropped. */
            website?: null | string;
        };
        FeedResponse: {
            language: string;
            /** @description The site's name (global siteName) in this language: the channel title. */
            title: string;
            /** @description The site's description (global organizationDescription) in this language. */
            description: string;
            /** @description The home page's path in this language (/ or /en): the channel link. */
            path: string;
            /** @description The live posts of the language, newest first, at most 50. */
            posts: components["schemas"]["PostSummary"][];
        };
        JsonObject: Record<string, never>;
        LanguageResponse: {
            /** @description The language code, such as nl or en. The default language has no URL prefix; the others use it. */
            code: string;
            /** @description The language's native name, such as Nederlands. */
            name: string;
            /** @description Whether this is the default language, which supplies every missing translation. */
            isDefault: boolean;
        };
        NavigationItem: {
            /** Format: uuid */
            pageId: string;
            label: string;
            /** @description The site-relative path, such as / or /en/over. */
            href: string;
        };
        /** @enum {unknown} */
        PageKind: "page" | "post";
        PageSeo: {
            title: string;
            description: string;
            noIndex: boolean;
            ogImage?: null | components["schemas"]["JsonObject"];
        };
        PostBlog: {
            /** Format: uuid */
            pageId: string;
            /** @description The blog page's navigation label in this language. */
            title: string;
            /** @description The blog page's site-relative path in this language. */
            path: string;
        };
        PostSummary: {
            /** Format: uuid */
            id: string;
            /** @description The post's navigation label, else its meta title. */
            title: string;
            /** @description The post's site-relative path in this language, such as /blog/my-post or /en/blog/my-post. */
            path: string;
            /**
             * Format: date
             * @description The post's date (YYYY-MM-DD).
             */
            date?: null | string;
            /** @description The post's excerpt, else its meta description. */
            excerpt: string;
            coverImage?: null | components["schemas"]["JsonObject"];
        };
        ProblemDetails: {
            type?: null | string;
            title?: null | string;
            /** Format: int32 */
            status?: null | number | string;
            detail?: null | string;
            instance?: null | string;
        };
        ResolvedPage: {
            /** Format: uuid */
            id: string;
            isHome: boolean;
            /** @description page or post. */
            kind: components["schemas"]["PageKind"];
            language: string;
            /** @description The page's site-relative path in this language. */
            path: string;
            seo: components["schemas"]["PageSeo"];
            /** @description The page's path in every language it is published in, this one included. */
            alternates: components["schemas"]["Alternate"][];
            /** @description The visible sections in order, their values resolved for the language with fallback. */
            sections: components["schemas"]["ResolvedSection"][];
            post?: null | components["schemas"]["ResolvedPost"];
            /**
             * Format: date-time
             * @description When the page was last published (UTC); in preview, when its draft was last saved.
             */
            dateModified: string;
        };
        ResolvedPost: {
            /**
             * Format: date
             * @description The post's date (YYYY-MM-DD): shown with the post, and the order of blog lists.
             */
            date?: null | string;
            coverImage?: null | components["schemas"]["JsonObject"];
            /** @description The blog page the post belongs to. */
            blog: components["schemas"]["PostBlog"];
        };
        ResolvedSection: {
            /** Format: uuid */
            id: string;
            /** @description The section type from the section library. */
            type: string;
            /** @description The resolved values by field name; their shape follows the section type. A postList section also has posts: [{ id, title, path, date, excerpt, coverImage }] (see PostSummary). */
            values: components["schemas"]["JsonObject"];
        };
        RouteResolution: components["schemas"]["RouteResolutionPageRouteResolution"] | components["schemas"]["RouteResolutionRedirectRouteResolution"];
        RouteResolutionPageRouteResolution: {
            /** @enum {string} */
            kind?: "page";
            language: string;
            page: components["schemas"]["ResolvedPage"];
        };
        RouteResolutionRedirectRouteResolution: {
            /** @enum {string} */
            kind?: "redirect";
            /** @description The site-relative path to redirect to. */
            location: string;
            /**
             * Format: int32
             * @description 301 (permanent) or 302 (temporary).
             */
            statusCode: number | string;
        };
        SitemapPage: {
            /** Format: uuid */
            pageId: string;
            isHome: boolean;
            /** @description True when the page should not be indexed in any language it is published in. */
            noIndex: boolean;
            /** @description The page's indexable paths per language. */
            urls: components["schemas"]["SitemapUrl"][];
            /**
             * Format: date-time
             * @description When the page was last published (UTC): the sitemap's lastmod.
             */
            lastModified: string;
        };
        SitemapResponse: {
            pages: components["schemas"]["SitemapPage"][];
        };
        SitemapUrl: {
            language: string;
            path: string;
        };
        SiteResponse: {
            /** @description The language code the site is rendered in. */
            language: string;
            /** @description The default language's code: it has no URL prefix and supplies every missing translation. */
            defaultLanguage: string;
            /** @description The languages the site is published in (every language in preview), the default first. */
            languages: components["schemas"]["LanguageResponse"][];
            /** @description The site-wide values by field name, resolved for the language: text as strings, images, links and lists resolved. */
            globals: components["schemas"]["JsonObject"];
            /** @description The pages shown in the navigation, in order. */
            navigation: components["schemas"]["NavigationItem"][];
        };
        ValidationProblemDetails: {
            type?: null | string;
            title?: null | string;
            /** Format: int32 */
            status?: null | number | string;
            detail?: null | string;
            instance?: null | string;
            errors?: {
                [key: string]: string[];
            };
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
