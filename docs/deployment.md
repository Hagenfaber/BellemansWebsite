# Deploying a site (Bellemans)

The site runs as one Docker stack, [`docker/stack.yml`](../docker/stack.yml), from images that GitHub Actions
publishes to GHCR. Your TLS reverse proxy sits in front of it.

## What runs

| Service | Image | Public | Purpose |
|---|---|---|---|
| `website` | `ghcr.io/hagenfaber/bellemanswebsite-frontend` | `WEBSITE_URL` (host port 3000) | The public site (server-rendered) |
| `admin` | `ghcr.io/hagenfaber/bellemanswebsite-admin` | `ADMIN_URL` (5301) | The CMS admin app and its login (BFF) |
| `keycloak` | `quay.io/keycloak/keycloak:26.8.2` | `AUTH_URL` (8190) | Admin logins |
| `rustfs` | `rustfs/rustfs:1.0.6` | `MEDIA_URL` (9400) | Images and videos (S3) |
| `admin-api`, `public-api` | `…-admin-api`, `…-public-api` | no | Content APIs |
| `postgres`, `keycloak-db` | `postgres:18-alpine` | no | Databases |

Image tags: `dev` for every push to the `dev` branch, `vX.Y.Z` for a tag `vX.Y.Z`. A push to `dev` also calls
the Portainer webhook of the dev stack. Nothing else deploys automatically.

## 1. DNS and proxy

Create four HTTPS names and route each to its host port:

| Name (example for dev) | Variable | Routes to |
|---|---|---|
| `dev.buildyouredge.be` | `WEBSITE_URL` | `:3000` |
| `admin.dev.buildyouredge.be` | `ADMIN_URL` | `:5301` |
| `auth.hagenfaber.eu` | `AUTH_URL` | `:8190` |
| `media.dev.buildyouredge.be` | `MEDIA_URL` | `:9400` |

The proxy must keep the `Host` header and send `X-Forwarded-Proto: https` and `X-Forwarded-For`
(Traefik and Nginx Proxy Manager do this by default). Allow request bodies up to 100 MB on the admin name
(media uploads).

## 2. Files on the server

Check out the repository (branch `main`) on the server, or copy these two folders:

- `sites/bellemans/seed/` → `SEED_DIR`. The content of the very first start. Afterwards the admin is the
  source of truth; the seed is read again only to fill gaps.
- The Keycloak realm → `REALM_DIR`. Render it on any machine with the repository, with the production
  URLs and a new client secret:

  ```sh
  export OIDC_CLIENT_SECRET=$(openssl rand -hex 32)   # keep it: the stack needs the same value
  ADMIN_URL=https://admin.dev.buildyouredge.be BFF_URL=https://admin.dev.buildyouredge.be \
    scripts/render-realm.sh bellemans --output /srv/bellemans/realm/realm.json
  ```

  The file contains the secret: keep it on the server only, never in git. The realm has no users; you
  create them in step 5.

## 3. Stack variables

Set these in Portainer (Stack → Environment variables) or in a `stack.env` file next to the stack.
Generate every secret with `openssl rand -hex 32`.

```env
SITE_SLUG=bellemans
IMAGE_TAG=dev

WEBSITE_URL=https://dev.buildyouredge.be
ADMIN_URL=https://admin.dev.buildyouredge.be
AUTH_URL=https://auth.hagenfaber.eu
MEDIA_URL=https://media.dev.buildyouredge.be

SEED_DIR=/srv/bellemans/repo/sites/bellemans/seed
REALM_DIR=/srv/bellemans/realm

DB_NAME=bellemans
KEYCLOAK_REALM=bellemans
OIDC_CLIENT_ID=bellemans-admin
API_AUDIENCE=bellemans-admin-api
MEDIA_BUCKET=bellemans-media

# secrets
DB_PASSWORD=
KEYCLOAK_DB_PASSWORD=
KEYCLOAK_ADMIN_PASSWORD=
RUSTFS_ACCESS_KEY=
RUSTFS_SECRET_KEY=
PREVIEW_SIGNING_KEY=
OIDC_CLIENT_SECRET=          # the value used to render the realm

# optional
DEEPL_API_KEY=               # machine translation in the admin
INDEXNOW_KEY=403f28bc7868182692411a099708abde
INDEXNOW_ENABLED=false       # true only on the real public domain
CONTACT_SENDER=Log           # Graph once Microsoft 365 is set up (docs/contact-delivery.md)
```

Optional settings: `WEBSITE_PORT`, `ADMIN_PORT`, `AUTH_PORT` and `MEDIA_PORT` change the host ports.
`TRUSTED_PROXY_NETWORK` is the stack network's subnet when Docker doesn't use the default `172.16.0.0/12`
pool. Find the subnet with `docker network inspect bellemans_default`.

## 4. Start

Create the stack in Portainer from `docker/stack.yml` (repository stack, branch `main`), or run:

```sh
docker compose -f docker/stack.yml --env-file stack.env up -d
```

The first start takes a few minutes. The Admin API creates the database, the media bucket and the
content. In order, the services start as postgres, keycloak and rustfs, then admin-api, then public-api,
then website and admin. Each waits until the one before it is healthy.

To put the dev stack on the webhook again, point the existing webhook
(`.github/workflows/docker-image.yml`) at this stack, or replace the old stack with this one.

## 5. First admin user

1. Open `AUTH_URL/admin`, sign in as `admin` with `KEYCLOAK_ADMIN_PASSWORD`.
2. Switch to realm **bellemans** → Users → Add user (username, email, Email verified on) → Create.
3. Credentials → Set password (Temporary off).
4. Role mapping → Assign role → Filter by realm roles → `content-admin` and `content-editor`.

`content-editor` edits and publishes content. `content-admin` can also delete pages, and manages languages,
redirects, contact requests and the export.

## 6. Check that it works

| Check | Expected |
|---|---|
| `docker compose ps` (or Portainer) | every service `healthy` / running |
| `WEBSITE_URL/` | the home page, with images |
| `WEBSITE_URL/blog` and `WEBSITE_URL/wiki` | the blog with one article; `/wiki` redirects to the article |
| `WEBSITE_URL/sitemap.xml`, `/robots.txt`, `/rss.xml` | XML / text, with `WEBSITE_URL` addresses |
| `ADMIN_URL/` | redirects to Keycloak; after login the admin dashboard |
| Admin → Pagina's → edit a text → Publiceren | the change is on the website after a refresh |
| Admin → Media → upload an image | it shows, served from `MEDIA_URL` |
| Website contact form | "sent" message; the request is in Admin → Berichten |

If something fails, look at the logs of the service in that row (`docker compose logs admin-api` …):

- **Login loops or "Invalid redirect uri".** The realm was rendered with another admin URL, or the proxy
  doesn't send `X-Forwarded-Proto`. Fix the realm (re-render, then delete the realm in Keycloak and restart
  keycloak), or fix the proxy.
- **Admin API exits: "IDX20803" / issuer errors.** `AUTH_URL` differs from Keycloak's public URL.
- **Website shows "Website tijdelijk niet beschikbaar".** public-api is not healthy, or `DB_*` doesn't match.
- **Images missing.** `MEDIA_URL` isn't routed to rustfs, or the bucket name differs from `MEDIA_BUCKET`.

## Production

Use the same stack with `IMAGE_TAG=vX.Y.Z` (create a git tag `vX.Y.Z` on `main` to build it) and
`WEBSITE_URL=https://buildyouredge.be`. Once the domain points at the new stack, set
`INDEXNOW_ENABLED=true`, add the site to Google Search Console and Bing Webmaster Tools, and submit
`https://buildyouredge.be/sitemap.xml`. Back up the `postgres-data` and `rustfs-data` volumes.
