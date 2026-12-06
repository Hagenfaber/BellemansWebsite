# Onboarding a new site

How to put a new client ("site") on the CMS, from an empty folder to a seeded, running website.

## Concepts

**One product, configured per client.** The backend, the admin, the website and the section library are
the same for every client, and every client runs the same Docker images. A site is data:

| Part | Where | What |
|---|---|---|
| Settings | `sites/<slug>/site.env` | non-secret values: public URL, realm, OIDC client, API audience, database, bucket, contact mail |
| Secrets | the environment, or the untracked `sites/<slug>/secrets.env` | client secret, preview signing key, storage keys, Graph secret, DeepL key |
| Keycloak realm | `sites/<slug>/keycloak/realm.json` | rendered from `docker/keycloak/realm-template.json` |
| Seed bundle | `sites/<slug>/seed/` | languages, globals (theme, organisation, navigation, footer, SEO), pages, media |
| Notes | `sites/<slug>/README.md` | what is specific to this client |

**Deployment model.** The infrastructure is shared: one PostgreSQL server, one Keycloak and one
S3-compatible object store (RustFS). Each site is isolated on it, with its **own database, own realm and
own bucket**, and runs its **own app containers**: Admin API, Public API, Admin BFF (which serves the
admin SPA) and the website. One install serving many sites (multi-tenancy) is not built.

**Locally**, `docker/docker-compose.yml` runs the whole stack of one site; the compose project is named
after the slug, so every site keeps its own volumes. The host ports are fixed, so one site's stack runs
at a time.

## 1. Create the site folder

```sh
scripts/new-site.sh <slug> [--name "Display name"] [--dev-users] [--dry-run]
```

The slug matches `^[a-z][a-z0-9-]{1,30}$`. The script refuses an existing `sites/<slug>`, copies
`sites/_template` (its neutral starter seed included), fills in the slug-derived values of the new
`site.env`, renders the realm (with the development users only when `--dev-users` is given) and prints
the next steps. `--dry-run` shows the `site.env` it would write and changes nothing.

| Value | Derived name | Example for `acme` |
|---|---|---|
| `KEYCLOAK_REALM` | `<slug>` | `acme` |
| `OIDC_CLIENT_ID` | `<slug>-admin` | `acme-admin` |
| `API_AUDIENCE` | `<slug>-admin-api` | `acme-admin-api` |
| `DB_NAME` | `<slug>` with `-` as `_` | `acme` |
| `MEDIA_BUCKET` | `<slug>-media` | `acme-media` |

## 2. Fill in `site.env`

`site.env` is a compose env file: `KEY=value` per line, comments allowed, values with spaces in double
quotes, no variable references. The URLs in it are the local development ones, except `SITE_URL`; a
deployment overrides them in the environment of the services (step 7).

| Variable | Meaning | Development value |
|---|---|---|
| `SITE_SLUG` | the site's slug; also the local compose project name | |
| `SITE_DISPLAY_NAME` | realm display name (login page title), docs | |
| `SITE_URL` | the public website | the client's domain |
| `ADMIN_URL` | origin of the admin SPA | `http://localhost:3001` |
| `BFF_URL` | origin of the Admin BFF | `http://localhost:5301` |
| `DB_NAME` | the site's database | |
| `KEYCLOAK_REALM` | the site's realm | |
| `OIDC_CLIENT_ID` | the Admin BFF's confidential client | |
| `API_AUDIENCE` | audience of the access tokens the Admin API accepts | |
| `MEDIA_BUCKET` | the site's bucket | |
| `MEDIA_PUBLIC_BASE_URL` | public URL of the bucket; media URLs are this plus a key | `http://localhost:9400/<bucket>` |
| `CONTACT_SENDER` | `Log` (contact requests go to the log) or `Graph` (Microsoft 365 mail) | `Log` |
| `CONTACT_SENDER_MAILBOX` | the mailbox that sends contact mail | |
| `CONTACT_RECIPIENTS` | comma-separated addresses that receive it | |
| `GRAPH_TENANT_ID` | the client's Entra tenant id | |
| `GRAPH_CLIENT_ID` | the app registration (client) id | |
| `INDEXNOW_ENABLED` | `true` submits changed pages to IndexNow ([search-engines.md](search-engines.md)); turn on once the website runs at `SITE_URL` | `false` |
| `INDEXNOW_KEY` | the site's IndexNow key, 32 hex characters, public by design; `scripts/new-site.sh` generates it | |

## 3. Secrets

Secrets never go in `site.env`. They come from the environment or from `sites/<slug>/secrets.env`
(ignored by git through `sites/.gitignore`; start from `sites/_template/secrets.env.example`). A value in
the environment wins over the file; an empty or missing one falls back to the **development default**,
which only the local stack may use.

| Secret | Used by | Development default |
|---|---|---|
| `OIDC_CLIENT_SECRET` | Admin BFF; rendered into the realm | `dev-admin-client-secret` |
| `PREVIEW_SIGNING_KEY` | Admin API signs preview links, Public API verifies them (≥ 32 characters, the same in both) | `dev-preview-signing-key-change-me-0123456789` |
| `RUSTFS_ACCESS_KEY`, `RUSTFS_SECRET_KEY` | Admin API (S3 writes); RustFS root credentials locally | `rustfsadmin` / `rustfsadmin` |
| `DB_PASSWORD` | password of the local Postgres user `cms` | `cms` |
| `GRAPH_CLIENT_SECRET` | Admin API, with `CONTACT_SENDER=Graph` | empty |
| `DEEPL_API_KEY` | Admin API machine translation; empty turns it off | empty |

Generate strong values, for example `openssl rand -base64 48`.

## 4. Database

On the shared Postgres server, one role and one database per site:

```sql
CREATE ROLE acme LOGIN PASSWORD '<strong password>';
CREATE DATABASE acme OWNER acme;
```

The Admin API creates and migrates the schema at startup (`Database__MigrateOnStartup=true`), so its role
must own the database. The Public API uses the same database.

Locally, compose creates `DB_NAME` when its Postgres volume is new, with the superuser `cms` /
`DB_PASSWORD`; there is nothing to do.

## 5. Media bucket

**Automatic:** with `Media__Storage__EnsureBucket=true` the Admin API creates the bucket at startup when it
is missing and (re)writes its anonymous-read policy. The local stack works this way. The storage
credentials must then be allowed to create buckets and set bucket policies.

**Manual** (production, when the Admin API runs with a key limited to its own bucket): create the bucket
and give it this policy, which lets anyone get an object and nothing else (no listing, no writes):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadObjects",
      "Effect": "Allow",
      "Principal": { "AWS": ["*"] },
      "Action": ["s3:GetObject"],
      "Resource": ["arn:aws:s3:::acme-media/*"]
    }
  ]
}
```

```sh
aws --endpoint-url https://s3.internal.example s3api create-bucket --bucket acme-media
aws --endpoint-url https://s3.internal.example s3api put-bucket-policy --bucket acme-media --policy file://policy.json
```

Then run the Admin API with `Media__Storage__EnsureBucket=false`. Media files are immutable (a replaced
file gets a new id), so the media host or CDN may cache them forever. No CORS is needed: the website and
the admin load media through `<img>` and `<video>`.

## 6. Keycloak realm

`docker/keycloak/realm-template.json` holds the realm every site gets: the realm roles `content-editor`
and `content-admin`; the confidential client `OIDC_CLIENT_ID` (standard flow only, PKCE S256, redirect
URIs, web origins and post-logout redirect URIs for `ADMIN_URL` and `BFF_URL`, `fullScopeAllowed: false`
with scope mappings for the two roles); an audience mapper that puts `API_AUDIENCE` in the access token;
and a mapper that puts the realm roles in a flat, multivalued `roles` claim of the access and ID tokens.

`scripts/render-realm.sh <slug>` renders it with the values of `site.env` (a variable set in the
environment wins) and `OIDC_CLIENT_SECRET`, validates the JSON and writes
`sites/<slug>/keycloak/realm.json`. That committed file is the **development** rendering: development
secret, and with `--dev-users` the users `admin`/`admin` (both roles) and `editor`/`editor`
(`content-editor`).

A deployment from [`docker/stack.yml`](../docker/stack.yml) needs none of this: the site bundle image carries
the unrendered template and Keycloak resolves its placeholders from the stack variables at import
([deployment.md](deployment.md), step 2). Add the site to the matrix of
`.github/workflows/docker-images.yml` (an `image: site-<slug>` entry with `build-args: SITE_SLUG=<slug>`) so
its bundle image is built.

For a **production** Keycloak outside that stack, render into an untracked file with the production URLs and the real secret, and
without development users:

```sh
ADMIN_URL=https://admin.acme.example BFF_URL=https://admin.acme.example \
OIDC_CLIENT_SECRET='<secret>' \
  scripts/render-realm.sh acme --output /secure/place/acme-realm.json
```

Import it into the shared Keycloak in one of these ways:

- the admin console: *Create realm → Resource file*, upload the file;
- at startup: put the file in `/opt/keycloak/data/import/` and start Keycloak with `--import-realm`
  (a realm that already exists is skipped; the local stack does this);
- the CLI, with Keycloak stopped: `/opt/keycloak/bin/kc.sh import --file acme-realm.json`.

An existing realm is never overwritten by an import: change it in the admin console, or delete it and
import again. Locally, Keycloak keeps its data inside the container, so recreating the container
re-imports `sites/<slug>/keycloak/realm.json`.

**First admin (production).** The realm has no users. In the Keycloak admin console, in the site's realm:
*Users → Create new user* (username, email, email verified), *Credentials → Set password* (temporary),
*Role mapping → Assign role* `content-admin` and `content-editor`. Editors get only `content-editor`.
Consider making OTP a required action for these accounts.

## 7. Environment per service

The names are ASP.NET Core configuration keys (`__` separates sections). The values below are what the
local compose stack sets; a deployment replaces the hosts and URLs with its own, and Keycloak's public
URL in `Authority` must be the issuer the tokens carry.

**Admin API** (`Brickhouse.Admin.Api`, internal only)

| Key | Local compose value |
|---|---|
| `ConnectionStrings__Brickhouse` | `Host=postgres;Port=5432;Database=${DB_NAME};Username=cms;Password=${DB_PASSWORD}` |
| `Database__MigrateOnStartup` | `true` |
| `Authentication__Authority` | `http://localhost:8190/realms/${KEYCLOAK_REALM}` |
| `Authentication__MetadataAddress` | `http://keycloak:8080/realms/${KEYCLOAK_REALM}/.well-known/openid-configuration` (only when the container reaches Keycloak on another address than the issuer) |
| `Authentication__Audience` | `${API_AUDIENCE}` |
| `Authentication__RequireHttpsMetadata` | `false` locally; `true` in production |
| `Site__SeedPath` | `/site/seed` (compose mounts `sites/<slug>/seed` there, read-only) |
| `Media__PublicBaseUrl` | `${MEDIA_PUBLIC_BASE_URL}` |
| `Media__Storage__ServiceUrl` | `http://rustfs:9000` |
| `Media__Storage__Bucket` | `${MEDIA_BUCKET}` |
| `Media__Storage__AccessKey`, `Media__Storage__SecretKey` | `${RUSTFS_ACCESS_KEY}`, `${RUSTFS_SECRET_KEY}` |
| `Media__Storage__EnsureBucket` | `true` (step 5) |
| `Preview__SigningKey` | `${PREVIEW_SIGNING_KEY}` |
| `Translation__DeepL__ApiKey` | `${DEEPL_API_KEY}` |
| `ContactRequests__Sender` | `${CONTACT_SENDER}` |
| `ContactRequests__Graph__TenantId`, `__ClientId`, `__ClientSecret`, `__SenderMailbox` | `${GRAPH_TENANT_ID}`, `${GRAPH_CLIENT_ID}`, `${GRAPH_CLIENT_SECRET}`, `${CONTACT_SENDER_MAILBOX}` |
| `ContactRequests__Graph__Recipients__0`, `__1`, … | one key per recipient address |
| `IndexNow__Enabled`, `IndexNow__Key`, `IndexNow__SiteUrl` | `${INDEXNOW_ENABLED:-false}`, `${INDEXNOW_KEY}`, `${SITE_URL}` ([search-engines.md](search-engines.md)) |

Compose cannot split a list, so it passes `CONTACT_RECIPIENTS` as `Recipients__0`: with more than one
recipient, add `ContactRequests__Graph__Recipients__1`, … in a compose override or the deployment's
environment. `scripts/site-env.sh` splits the list for host runs.

**Public API** (`Brickhouse.Public.Api`, internal only: the website's server is its only caller)

| Key | Local compose value |
|---|---|
| `ConnectionStrings__Brickhouse` | as the Admin API |
| `Media__PublicBaseUrl` | `${MEDIA_PUBLIC_BASE_URL}` |
| `Preview__SigningKey` | the Admin API's value |
| `ForwardedHeaders__KnownNetworks__0` | `${TRUSTED_PROXY_NETWORK:-172.16.0.0/12}` |

The website's server forwards the visitor's address in `X-Forwarded-For`; the Public API believes it only
from the trusted network. Set `TRUSTED_PROXY_NETWORK` to the subnet of the Docker network the website
container shares with the Public API:

```sh
docker network inspect <project>_default --format '{{(index .IPAM.Config 0).Subnet}}'
```

The default, `172.16.0.0/12`, is Docker's default bridge pool; a Docker daemon with other
`default-address-pools` needs the variable set. Host runs (`scripts/site-env.sh`) trust loopback.

**Admin BFF** (`Brickhouse.Admin.Bff`, public at `ADMIN_URL`; serves the admin SPA)

| Key | Local compose value |
|---|---|
| `Bff__AdminApiUrl` | `http://admin-api:8080` |
| `Bff__WebsiteUrl` | `${WEBSITE_URL}`: the website the admin links to and previews (the site's `SITE_URL` in production) |
| `Bff__DataProtectionKeysPath` | `/keys` (a persistent volume: it holds the keys of the session cookie) |
| `Oidc__Authority` | `http://localhost:8190/realms/${KEYCLOAK_REALM}` |
| `Oidc__MetadataAddress` | `http://keycloak:8080/realms/${KEYCLOAK_REALM}/.well-known/openid-configuration` (as above) |
| `Oidc__ClientId` | `${OIDC_CLIENT_ID}` |
| `Oidc__ClientSecret` | `${OIDC_CLIENT_SECRET}` |
| `Oidc__RequireHttpsMetadata` | `false` locally; `true` in production |

The admin SPA reads the website URL at runtime from the BFF (`GET /bff/config`, from `Bff__WebsiteUrl`),
so every site runs the same BFF image; set `WEBSITE_URL` in `sites/<slug>/site.env`.

**Website**: the public URL (`SITE_URL`) and the Public API's internal URL; see the website's own
documentation for the exact variable names. It also serves `INDEXNOW_KEY` at `/indexnow-key.txt`.

**On the host.** `source scripts/site-env.sh <slug>` exports all of the above for running the services
with `dotnet run` against the local stack: the same keys with `localhost` endpoints (Postgres
`localhost:5440`, Keycloak `http://localhost:8190` without metadata addresses, RustFS
`http://localhost:9400`, Admin API `http://localhost:5201`) and `Site__SeedPath` pointing at the
absolute path of `sites/<slug>/seed`. `ASPNETCORE_ENVIRONMENT` stays with the launch profiles.

## 8. DNS

| Name | Points at | Setting |
|---|---|---|
| the website, e.g. `www.acme.example` (and the apex) | the site's website container, behind the TLS proxy | `SITE_URL` |
| the admin, e.g. `admin.acme.example` | the site's Admin BFF | `ADMIN_URL` = `BFF_URL` |
| the media, e.g. `media.acme.example` | the shared object store or a CDN in front of it (path-style: `/<bucket>/<key>`) | `MEDIA_PUBLIC_BASE_URL` = `https://media.acme.example/acme-media` |

Keycloak is shared and keeps its own name (its realm URL is the `Authority`). The Admin API and the
Public API get no public name.

## 9. Seeding

The Admin API reads the seed bundle from `Site:SeedPath` (`Site__SeedPath`), a directory:

| File | Content |
|---|---|
| `languages.json` | the languages, which one is the default and which are published |
| `pages.json` | `globals` (theme, organisation, navigation, footer, SEO, analytics, contact), `pages` (id, home flag, order, `kind`, `parentId`, document) and `redirects` (optional) |
| `media.json` + `media/**` | the media entries (id, kind, file, focal point, alt texts) and the original files |
| `contact-emails.json` + its HTML files (optional) | the contact e-mail templates: the notification to the site owner and the automatic replies to visitors |

On every start, after migrating, the Admin API seeds idempotently:

- languages whose code is missing (existing ones are left alone; a seeded default only becomes the
  default while there is none);
- media whose id is missing in the database are uploaded and processed; files missing from the bucket
  are stored again;
- pages only when the site has no page at all, with the seed's redirects;
- globals only when they are absent;
- contact e-mail templates only when the site has no template at all.

A page's `kind` is `page` (the default) or `post`. A post (a blog article) has a `parentId`: the id of
the seeded page that is its blog page (not home, not a post). Its address is the blog page's address
plus its own slug (`/blog/my-post`, `/en/blog/my-post`), it is live in a language only while the blog
page is, and it is never in the navigation. Its document has `post: { "date": "YYYY-MM-DD",
"coverImage": { "mediaId": "…", "alt": null } }` and an optional `excerpt` per language (the teaser on
the blog list and in the RSS feed; the meta description stands in when empty). A `postList` section
lists the posts: on the blog page its own, on any other page all of the site's.

`redirects` are `{ "fromPath": "/old", "toPath": "/new", "statusCode": 301 }` (301 when omitted), for
addresses of a previous website. One from a path that a seeded page lives at is skipped and reported.

`contact-emails.json` holds the templates of the e-mails a contact form message leads to (see
[contact-delivery.md](contact-delivery.md#e-mail-templates)):

```json
{
  "notification": { "subject": "Nieuw contactbericht van {{name}}", "htmlFile": "contact-emails/notification.html" },
  "autoReplies": [
    { "languageCode": "nl", "enabled": true, "subject": "Bedankt voor je bericht, {{name}}", "htmlFile": "contact-emails/auto-reply-nl.html" }
  ]
}
```

Both keys are optional. `htmlFile` is relative to the seed directory and may not leave it. Without a
`notification` the built-in one applies; an automatic reply is only sent in a language that has an enabled
one. An automatic reply in a language the bundle does not seed, or a template that is invalid (an unknown
placeholder, a missing HTML file, a subject over 200 characters), is skipped and reported.

Seeded pages and globals are published (version 1, by `seed`). After the first start, the admin is the
source of truth: changing the seed bundle does not change existing content. Without `Site:SeedPath` the
database is migrated and nothing is seeded.

So: run the Admin API once (step 10) and the site has its content. The neutral starter of
`sites/_template/seed` gives a new site a home page and a contact page with a neutral theme; replace it
with the client's bundle before the first start, or edit the content in the admin afterwards.

## 10. Running it locally

```sh
# postgres (5440), keycloak (8190), rustfs (9400 S3, 9401 console)
docker compose -f docker/docker-compose.yml --env-file sites/<slug>/site.env up -d
# ...plus the Admin API (5201), Public API (5101) and Admin BFF (5301)
docker compose -f docker/docker-compose.yml --env-file sites/<slug>/site.env --profile apps up -d --build
# with real secrets: add the secrets file after site.env
docker compose -f docker/docker-compose.yml --env-file sites/<slug>/site.env \
  --env-file sites/<slug>/secrets.env --profile apps up -d --build
```

For Bellemans, the first site:

```sh
docker compose -f docker/docker-compose.yml --env-file sites/bellemans/site.env up -d
```

Switching sites: stop the running stack first (`docker compose -f docker/docker-compose.yml --env-file
sites/<other>/site.env stop`; volumes are kept), then start the other one. Or run the services on the
host: `source scripts/site-env.sh <slug>`, then `dotnet run --project backend/Brickhouse.Admin.Api` (and the
Public API and the BFF).

Starting over from the seed bundle (development only: it deletes every edit, version and redirect of the
site's database; Keycloak and the media bucket are kept): stop the Admin and Public APIs, run
`scripts/reset-dev-db.sh <slug>`, then start the Admin API again. It migrates and seeds the empty
database; media files already in the bucket are reused, missing ones are uploaded again.

Keycloak's admin console is <http://localhost:8190> (`admin`/`admin`); the RustFS console is
<http://localhost:9401> (`rustfsadmin`/`rustfsadmin`).

## Contact mail (Microsoft 365)

With `CONTACT_SENDER=Graph` the Admin API mails contact requests through Microsoft Graph, as the client's
own mailbox. The full mailbox setup is in [contact-delivery.md](contact-delivery.md). In short:

1. **App registration** in the client's Entra tenant: single tenant, a client secret (note its expiry
   date). Grant **no** Microsoft Graph `Mail.Send` application permission and give **no** admin consent
   for mail in Entra: that would allow sending as every mailbox in the tenant. The permission comes from
   Exchange Online instead, limited to one mailbox.
2. **Exchange Online RBAC for Applications** (`Connect-ExchangeOnline` as an Exchange administrator):

   ```powershell
   # The service principal of the app: AppId = the client id; ObjectId = the object id of the
   # *enterprise application* (not of the app registration).
   New-ServicePrincipal -AppId <client-id> -ObjectId <enterprise-app-object-id> -DisplayName "<site> contact mail"

   # A scope that contains exactly the sending mailbox.
   New-ManagementScope -Name "<site> contact mailbox" -RecipientRestrictionFilter "PrimarySmtpAddress -eq '<mailbox>'"

   # Send as that mailbox, and only that one.
   New-ManagementRoleAssignment -App <client-id> -Role "Application Mail.Send" -CustomResourceScope "<site> contact mailbox"

   # Check: InScope must be True for the mailbox (and False for any other).
   Test-ServicePrincipalAuthorization -Identity <client-id> -Resource <mailbox>
   ```

3. **Wait**: the assignment takes 30 minutes to 2 hours to take effect.
4. **Configure the site**: in `site.env` `CONTACT_SENDER=Graph`, `CONTACT_SENDER_MAILBOX`,
   `CONTACT_RECIPIENTS`, `GRAPH_TENANT_ID`, `GRAPH_CLIENT_ID`; in the secrets `GRAPH_CLIENT_SECRET`. With
   more than one recipient under compose, see the note on `Recipients__1` in step 7.
5. Renew the client secret before it expires.
