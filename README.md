# Brickhouse — our website builder

Brickhouse is our internal, self-hosted website builder (Build your edge is its first site): pages built
from a library of responsive sections, draft and publish with version history, live preview with click-to-
edit, a media library, per-language SEO and translations, and a contact form that delivers through the
backend. Every client ("site") runs the same Docker images; what makes a site specific is data in
`sites/<slug>/`. The first site is https://buildyouredge.be (`sites/bellemans`).

The layout follows the c7-apps monorepo: a .NET backend in `backend/`, a bun + Turborepo frontend in
`frontend/`, local infrastructure in `docker/`.

| Part | Path | Local URL |
|---|---|---|
| Public website (TanStack Start, server-side rendered, themed per site) | `frontend/apps/website` | http://localhost:3000 |
| Admin panel (TanStack Start SPA, Dutch and English) | `frontend/apps/admin` | http://localhost:3001 |
| Shared UI primitives | `frontend/packages/ui` | |
| Public API: published content, routes, sitemap, preview, contact form intake | `backend/Brickhouse.Public.Api` | http://localhost:5101 |
| Admin API: pages, globals, media, redirects, languages, contact delivery, scheduling | `backend/Brickhouse.Admin.Api` | http://localhost:5201 |
| Admin BFF: Keycloak sign-in, session, `/api` proxy; serves the admin SPA in production | `backend/Brickhouse.Admin.Bff` | http://localhost:5301 |
| Section library (product code) | `backend/Brickhouse.Domain/ContentModel/section-types.json` | |
| Sites: settings, seed bundle, realm | `sites/<slug>/` (`bellemans`, `_template`) | |
| PostgreSQL 18, Keycloak 26, RustFS | `docker/docker-compose.yml` | `5440`, `8190`, `9400` / `9401` |

## How it fits together

1. The section library defines every section type and the site-wide settings ("globals": theme,
   organisation, navigation, footer, SEO, analytics). The admin generates its forms from it; the website
   has one renderer per section type.
2. On start, the Admin API migrates the database and seeds a site from its bundle in `sites/<slug>/seed`
   (languages, globals, pages, media). Seeding never overwrites what editors changed.
3. Editors work on drafts in the admin, preview them in the real website, and publish. Each publish keeps a
   version. A changed slug creates a 301 redirect.
4. The website server fetches published content from the Public API (cached 30 seconds). The browser
   never calls an API directly.
5. Contact form submissions are stored by the Public API and delivered by the Admin API through Microsoft
   Graph, with retries. Every attempt and error is recorded and visible under **Berichten** in the admin.
   See [docs/contact-delivery.md](docs/contact-delivery.md).

The default language is served without a URL prefix; other published languages get one (`/en/over`).

## Run locally

Prerequisites: Docker, the .NET 10 SDK, and Bun.

```bash
docker compose -f docker/docker-compose.yml --env-file sites/bellemans/site.env up -d   # postgres, keycloak, rustfs
source scripts/site-env.sh bellemans
dotnet run --project backend/Brickhouse.Admin.Api      # migrates, creates the bucket, seeds; start it first
dotnet run --project backend/Brickhouse.Public.Api
dotnet run --project backend/Brickhouse.Admin.Bff
cd frontend && bun install && bun dev                 # website on :3000, admin on :3001
```

To start over from the seed bundle (drops the site's development database; Keycloak and the media
bucket are kept): stop the Admin and Public APIs, run `scripts/reset-dev-db.sh bellemans`, then start the
Admin API again — it migrates and reseeds.

Sign in to the admin as `admin` / `admin` or `editor` / `editor`. All credentials in `docker/` and
`sites/*/site.env` are development values. In Development, contact mail is only logged, never sent.

## Checks

These are the commands the pull-request workflow runs.

```bash
dotnet build backend/Brickhouse.slnx
dotnet format backend/Brickhouse.slnx --verify-no-changes
dotnet test backend/Brickhouse.slnx --configuration Release   # needs Docker (Testcontainers)

cd frontend
bun install --frozen-lockfile
bun biome-check
bun check-types
bunx turbo run test
bun run build
```

Use Bun 1.3.11 when dependencies change: newer Bun versions write a `bun.lock` format that Turborepo
cannot read.

## Changing things

- **A new client:** `scripts/new-site.sh <slug>`, then follow [docs/new-site.md](docs/new-site.md).
- **A new section type or global field:** add it to `section-types.json`, add its renderer to the website's
  section registry, and update the seed bundles that should use it. Tests fail when the library and the
  renderers disagree.
- **An API change:** regenerate the frontend types with `bun generate:api` from `frontend/` while the APIs
  run. Never edit `src/lib/api/generated/` by hand.
- **A database change:** from `backend/Brickhouse.Database`, run
  `dotnet tool restore && dotnet ef migrations add <Name> --startup-project ../Brickhouse.Admin.Api`.

## Deployment

Pushing to `dev` builds the images and triggers the Portainer webhook; a `v*.*.*` tag builds them for
production. The images are `ghcr.io/hagenfaber/bellemanswebsite-{frontend,public-api,admin-api,admin}` and
are the same for every site; `admin` is the BFF serving the admin panel. `…-site-<slug>` is the one
per-site image: the site's seed and realm template, so a server needs no checkout. Per-site configuration and
secrets are described in [docs/new-site.md](docs/new-site.md). To deploy a site, follow
[docs/deployment.md](docs/deployment.md) with the stack in [docker/stack.yml](docker/stack.yml).

## Third-party licences

The admin panel bundles [yoastseo](https://github.com/Yoast/wordpress-seo/tree/trunk/packages/yoastseo)
(GPL-3.0) for the SEO and readability analysis of a page, and its Dutch messages are taken from the
WordPress.org translations of the Yoast SEO plugin (GPL-2.0-or-later;
`frontend/apps/admin/src/features/pages/analysis/translations/`, refreshed with
`frontend/apps/admin/scripts/update-yoast-translations.ts`). Distributing the admin image therefore means
distributing GPL-licensed code under the GPL's terms.
