# Build your edge (`bellemans`)

The first site of the CMS: the public website of "Build your edge", a sport-psychology practice, at
<https://buildyouredge.be>. Everything that makes this site different from other clients is in this
folder; the code and the Docker images are the same for every site
([docs/new-site.md](../../docs/new-site.md)).

| What | Where | Value |
|---|---|---|
| Settings (non-secret) | [`site.env`](site.env) | site URL, realm, bucket, database, contact mail |
| Secrets | `secrets.env` (untracked; template in [`sites/_template/secrets.env.example`](../_template/secrets.env.example)) | none needed locally: compose and the scripts fall back to development defaults |
| Keycloak realm | [`keycloak/realm.json`](keycloak/realm.json) | realm `bellemans` ("Build your edge"), client `bellemans-admin`, audience `bellemans-admin-api` |
| Database | Postgres | `bellemans` |
| Media bucket | RustFS / S3 | `bellemans-media`, anonymous read |
| Seed bundle | [`seed/`](seed) | languages, globals, pages and the original photos and videos of the site |

The names keep the slug `bellemans` (the product's working name started here), so the existing
development stack, its database and its media stay valid.

## Keycloak realm

`keycloak/realm.json` is the **development** rendering: client secret `dev-admin-client-secret` and the
users `admin`/`admin` (`content-editor` + `content-admin`) and `editor`/`editor` (`content-editor`).
Re-render it after changing the realm values in `site.env`:

```sh
scripts/render-realm.sh bellemans --dev-users
```

Production renders without `--dev-users`, with the real `OIDC_CLIENT_SECRET`, into an untracked file
(`--output`), and creates the first admin user in the Keycloak admin console.

## Seed bundle

`seed/` holds the site as it was migrated from the original hand-written website: the languages (Dutch
by default), the globals, the pages with their exact Dutch texts, and the original full-quality media.
The Admin API seeds it on start (`Site:SeedPath`): pages only when no page exists, globals only when
absent, media when missing from the database or the bucket. After the first start, the admin is the
source of truth; the seed is not re-applied.

The old website's "Wiki" page is now the **Blog** page (`/blog`, `/en/blog`, in the navigation) with one
article, "De rol van sportpsychologie in mentaal welzijn en prestaties" (`/blog/de-rol-van-sportpsychologie`,
`/en/blog/the-role-of-sport-psychology`). The seed redirects the old `/wiki` and `/en/wiki` to it (301).
**To check with the practice:** the article's date, `2025-01-15`, is a placeholder (the real publication
date is unknown); its cover image is `media/images/runningladies.jpg`.

## Look and organisation

The theme (brand colours, fonts, corner radius, logo, favicon), the practice's details (structured
data, locations, opening hours), navigation, footer, analytics and Search Console verification are
globals: in the seed for the first start, edited in the admin afterwards ("Huisstijl" and
"Bedrijfsgegevens"). No client value is in the code.

## Contact mail — to fill in

`CONTACT_SENDER=Log` for now: contact requests are stored and written to the Admin API's log. To mail
them through the practice's Microsoft 365, the practice provides its mailbox, the recipient
addresses, the Entra tenant id and an app registration; then fill in `CONTACT_SENDER_MAILBOX`,
`CONTACT_RECIPIENTS`, `GRAPH_TENANT_ID` and `GRAPH_CLIENT_ID` in `site.env`, `GRAPH_CLIENT_SECRET` in
`secrets.env`, and set `CONTACT_SENDER=Graph`. The mailbox setup (Exchange Online RBAC for
Applications) is in [docs/contact-delivery.md](../../docs/contact-delivery.md); the summary is in
[docs/new-site.md](../../docs/new-site.md#contact-mail-microsoft-365).

## Running it locally

```sh
docker compose -f docker/docker-compose.yml --env-file sites/bellemans/site.env up -d          # postgres, keycloak, rustfs
docker compose -f docker/docker-compose.yml --env-file sites/bellemans/site.env --profile apps up -d --build
# or the .NET services on the host:
source scripts/site-env.sh bellemans && dotnet run --project backend/Brickhouse.Admin.Api
```
