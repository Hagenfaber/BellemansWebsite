import { createCsrfMiddleware, createMiddleware, createStart } from '@tanstack/react-start';
import { TRAILING_SLASH_STATUS, trailingSlashLocation } from '@/lib/site/trailing-slash';

/** `/over/` → `/over` permanently, before routing; the router alone would answer with a temporary 307. */
const trailingSlashMiddleware = createMiddleware({ type: 'request' }).server(({ request, next }) => {
    const location = trailingSlashLocation(new URL(request.url));
    if (location === undefined) {
        return next();
    }

    return new Response(null, { status: TRAILING_SLASH_STATUS, headers: { Location: location } });
});

/** Defining start.ts replaces Start's default CSRF protection of server functions, so it is installed here. */
const csrfMiddleware = createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === 'serverFn' });

export const startInstance = createStart(() => ({
    requestMiddleware: [csrfMiddleware, trailingSlashMiddleware],
}));
