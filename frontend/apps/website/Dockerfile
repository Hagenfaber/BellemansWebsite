# Production image of the public website (@brickhouse/website): TanStack Start with server-side
# rendering, served by srvx on Bun. Build context is frontend/:
#   docker build -f apps/website/Dockerfile -t website .
#
# Runtime configuration:
#   PUBLIC_API_URL  Brickhouse.Public.Api base URL, reached from this container only (never the browser)
#   SITE_URL        public origin for canonical URLs, hreflang alternates and the sitemap
#   ADMIN_URL       the admin app, the only origin allowed to frame the draft preview
#   TRUST_PROXY     "true" behind a trusted reverse proxy (visitor IP from X-Forwarded-For)
#   INDEXNOW_KEY    the site's IndexNow key (the Admin API's IndexNow__Key), served at /indexnow-key.txt;
#                   unset → that URL is a 404. Runtime only: the key belongs to the site, not the image.
# The image holds no client content: theme, logo, texts and tracking come from the site's CMS.

# Install dependencies. Only the manifests are copied, so a source change does not invalidate this layer.
FROM oven/bun:1.3.11-alpine AS deps
WORKDIR /app
COPY package.json bun.lock ./
# Every workspace manifest is needed: a frozen install fails when bun.lock lists a workspace it cannot see.
COPY apps/website/package.json apps/website/package.json
COPY apps/admin/package.json apps/admin/package.json
COPY packages/ui/package.json packages/ui/package.json
RUN bun install --frozen-lockfile

# Build the client assets and the SSR server bundle (dist/client, dist/server/server.js).
FROM deps AS builder
COPY . .
RUN cd apps/website && bunx --bun vite build

# The server bundle imports its npm dependencies at runtime, so the installed node_modules come along
# (@brickhouse/ui is a workspace package and is bundled into dist/).
FROM oven/bun:1.3.11-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PUBLIC_API_URL=http://localhost:5101 \
    SITE_URL=http://localhost:3000 \
    ADMIN_URL=http://localhost:3001
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/website/node_modules ./apps/website/node_modules
COPY --from=builder /app/apps/website/package.json ./apps/website/package.json
COPY --from=builder /app/apps/website/dist ./apps/website/dist
WORKDIR /app/apps/website
USER bun
EXPOSE 3000
CMD ["bun", "--bun", "run", "start"]
