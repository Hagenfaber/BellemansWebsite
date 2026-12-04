<!-- template:start -->
# Site template

`scripts/new-site.sh <slug>` copies this folder to `sites/<slug>/`, fills in the `__SLUG__`,
`__DB_NAME__` and `__DISPLAY_NAME__` placeholders of `site.env`, this README and
`secrets.env.example`, drops this paragraph, and renders the site's Keycloak realm. `seed/` is a neutral
starter (languages, globals with a neutral theme, a home page and a contact page). Onboarding a client
end to end: [docs/new-site.md](../../docs/new-site.md).
<!-- template:end -->
# __DISPLAY_NAME__ (`__SLUG__`)

Everything that makes this client's site different from the others. The code and the Docker images are
the same for every site; see [docs/new-site.md](../../docs/new-site.md).

| What | Where | Value |
|---|---|---|
| Settings (non-secret) | [`site.env`](site.env) | public URL, realm, bucket, database, contact mail |
| Secrets | `secrets.env` (untracked, from [`secrets.env.example`](secrets.env.example)) | client secret, preview key, storage keys, Graph secret, DeepL key |
| Keycloak realm | [`keycloak/realm.json`](keycloak/realm.json), rendered by `scripts/render-realm.sh __SLUG__` | realm `__SLUG__`, client `__SLUG__-admin`, audience `__SLUG__-admin-api` |
| Database | the shared Postgres server | `__DB_NAME__` |
| Media bucket | the shared S3 store (RustFS) | `__SLUG__-media`, anonymous read |
| Seed bundle | [`seed/`](seed) | languages, globals (theme, organisation, navigation, footer, SEO), pages, media |

## Look and organisation

The theme (colours, fonts, corner radius, logo, favicon), the organisation details (structured data),
navigation, footer, analytics and SEO settings are content: they live in the globals, which the seed
bundle provides on the first start and editors change in the admin afterwards.

## Contact mail

`CONTACT_SENDER=Log` writes contact requests to the Admin API's log. To mail them, fill in the mailbox,
recipients, tenant and app registration in `site.env`, `GRAPH_CLIENT_SECRET` in `secrets.env`, and set
`CONTACT_SENDER=Graph` ([docs/new-site.md](../../docs/new-site.md#contact-mail-microsoft-365)).

## Running it locally

```sh
docker compose -f docker/docker-compose.yml --env-file sites/__SLUG__/site.env up -d
docker compose -f docker/docker-compose.yml --env-file sites/__SLUG__/site.env --profile apps up -d --build
```
