# Search engines: IndexNow and Google

A published change reaches search engines in two ways:

| Search engine | How it learns about a change |
|---|---|
| Bing, Yandex, Seznam, Naver, Yep and the other [IndexNow](https://www.indexnow.org) participants | the Admin API submits the changed URLs right after publishing |
| Google (which does not use IndexNow) | the sitemap's `<lastmod>` and Google Search Console |

## IndexNow

When a page is published (now or by the scheduler) or deleted, the Admin API queues the paths that changed:
every live path of the page, the old paths that now redirect, and the paths of languages it no longer
publishes (a deletion: the page's former paths). A background job collects them for `IndexNow:BatchDelay`
(10 s), merges duplicates and posts them to the IndexNow endpoint as one request (at most 10 000 URLs each):

```json
{ "host": "buildyouredge.be", "key": "…", "keyLocation": "https://buildyouredge.be/indexnow-key.txt", "urlList": ["https://buildyouredge.be/over"] }
```

IndexNow then fetches `keyLocation` and checks that the file holds the key: the website serves
`INDEXNOW_KEY` as plain text at `/indexnow-key.txt` (404 when unset). The key is public by design; it only
proves that whoever submits controls the site.

**Best effort.** The queue lives in memory: changes still waiting when the Admin API stops are not
submitted, nothing is retried, and a failure never affects publishing. The sitemap remains the complete
record, so search engines catch up on their next visit. The delay also lets the publish request commit
before search engines come to look; a publication whose save fails afterwards is still submitted, which is
harmless.

### Settings

| `site.env` | Admin API key | Meaning | Default |
|---|---|---|---|
| `INDEXNOW_ENABLED` | `IndexNow__Enabled` | submit at all | `false` |
| `INDEXNOW_KEY` | `IndexNow__Key` | 8–128 letters, digits or hyphens; `scripts/new-site.sh` generates 32 hex characters | |
| `SITE_URL` | `IndexNow__SiteUrl` | the public website, absolute, no trailing slash | |
| | `IndexNow__Endpoint` | where submissions go (forwarded to every participant) | `https://api.indexnow.org/indexnow` |
| | `IndexNow__KeyPath` | the key file's path on the website | `/indexnow-key.txt` |
| | `IndexNow__BatchDelay` | how long changes are collected (`hh:mm:ss`) | `00:00:10` |

With `IndexNow__Enabled=true` the Admin API refuses to start on an invalid key, site URL, endpoint or key
path. The website needs the same `INDEXNOW_KEY` in its runtime environment. Turn IndexNow on only once the
website really runs at `SITE_URL`: IndexNow checks the key file on that host.

### Reading the log

A submission logs one line. Information: `IndexNow accepted N URL(s) (HTTP 200/202)`. Warnings, with a hint:

| Status | Meaning | What to check |
|---|---|---|
| 400 | malformed submission | `IndexNow:SiteUrl`, `IndexNow:KeyPath` |
| 403 | key not valid | the website does not serve the key file at `keyLocation`, or it holds another key: compare the website's `INDEXNOW_KEY` with the Admin API's |
| 422 | URLs not on the host | the URLs or the `keyLocation` are not on the host of `IndexNow:SiteUrl` |
| 429 | too many requests | IndexNow considers the site spammy: raise `IndexNow:BatchDelay` |
| 5xx | IndexNow's problem | nothing to do; the sitemap covers it |

A timeout or network error is logged as a warning too. On start the job logs whether IndexNow is on.

## Google

Google ignores IndexNow. It reads the sitemap (`/sitemap.xml` on the website), whose `<lastmod>` per page is
the page's last publication (the Public API's `GET /api/sitemap` returns it as `lastModified`, UTC). Add the
site to [Google Search Console](https://search.google.com/search-console), verify it (the
`googleSiteVerification` global renders the meta tag), and submit the sitemap once; Google then revisits it
on its own schedule. For an urgent page, use the URL inspection tool's "Request indexing".
