# Contact form delivery

Every contact form submission goes through the backend, is stored, and is then emailed to the site
owner by a background job that retries and records every attempt. When an automatic reply is enabled in
the visitor's language, the visitor gets one too, delivered and retried on its own. Admins see each
message, the status of both e-mails and every delivery attempt in the admin under **Berichten**, can send
failed e-mails again or delete a message, and edit both e-mails under **Berichten → E-mailsjablonen**.

Nothing in the code or the appsettings names a site, a domain or a mailbox: every site-specific value
below is configuration.

## Flow

1. The browser posts the form to the website's own server function; the browser never calls an API.
   The website server calls `POST {PUBLIC_API_URL}/api/contact-requests` and passes the visitor's
   address in `X-Forwarded-For`.
2. The Public API validates the request, stores it as `pending` (due now) and answers `202 { id }`.
   From here on the message is safe, even if email delivery fails later. If an enabled automatic reply
   exists in the request's language at this moment, the request also gets a pending automatic reply;
   which text it gets is decided when it is sent.
   - A filled-in honeypot field (`website`) is answered `202` with a random id and is not stored.
   - Invalid fields: `400` with `validationKeys` such as `contact.name.required`,
     `contact.email.invalid`, `contact.message.tooLong` (`contact.<field>.<required|invalid|tooLong>`
     for `name`, `email`, `phone`, `message`, plus `contact.language.invalid` and
     `contact.pagePath.invalid`); `errors` is keyed by the camelCase field name.
   - More than `ContactRequests:RateLimit:PermitLimit` requests per
     `ContactRequests:RateLimit:WindowSeconds` from one visitor: `429` with `Retry-After`.
   - Database unreachable: `503`; nothing was stored and the website shows its fallback text.
   - Every answer carries `Cache-Control: no-store`.
3. In the Admin API, `ContactRequestDispatcher` runs every `DispatchIntervalSeconds`. It sends the due
   e-mails one at a time (a request's notification before its automatic reply), at least
   `SendSpacingMilliseconds` apart, through the configured sender, and saves each attempt on its own.
   The notification and the automatic reply each have their own status, attempts and retry schedule;
   every attempt records which of the two it was (`kind`: `notification` or `autoReply`).
4. Each attempt ends one of three ways:
   - **Success**: the e-mail becomes `sent`.
   - **Transient error** (timeout, network error, 408, 429, 5xx, sign-in without an AADSTS code): the
     request is tried again after 1 minute, 5 minutes, 30 minutes, 2 hours and 6 hours, or later when
     the provider's `Retry-After` says so. If the sixth attempt also fails, the e-mail becomes `failed`.
   - **Permanent error** (bad credentials or permissions, unknown mailbox, other 4xx, missing settings):
     only a configuration change can fix these, so the e-mail becomes `failed` at once. An automatic
     reply whose template was disabled or deleted after the message arrived also fails at once, without a
     send: `Not sent: the automatic reply in 'nl' was disabled or deleted after the message arrived.`
5. **Opnieuw versturen** in the admin (`POST /api/contact-requests/{id}/retry`, content-admin only,
   activity `contact.retried`) puts every failed e-mail of the request back to `pending`, due now, with a
   fresh retry schedule; it is allowed when at least one has failed. **Verwijderen** (`DELETE`, activity `contact.deleted`) removes it and its attempts.
6. A daily job deletes requests older than `RetentionDays`, whatever their status, with their attempts.

Delivery is *at least once*. The dispatcher saves each attempt after the provider has answered. If that
save fails (for example the host stops, or the database goes away at that moment), the request stays
`pending` and is sent again. Run one Admin API instance.

The message list's status, its filter and the dashboard's failed alert are about the notification; the
list also shows the automatic reply's status (`autoReplyStatus`, null without one) and the detail its
full state (`autoReply`).

## E-mail templates

A content admin edits both e-mails in the admin (`/api/contact-email-templates`, content-admin only):

- **Melding aan jou** (`notification`): one template for every language, always on. While none is saved
  the built-in one applies: subject `Nieuw contactbericht van {{name}}` and every detail on a line of its
  own. **Standaard herstellen** deletes the saved one (activity `contactEmail.reset`).
- **Automatisch antwoord** (`autoReply`): one per site language, each on or off. There is no built-in
  one: a language without an enabled template sends no automatic reply.

Subject and HTML may use the placeholders `{{name}}`, `{{email}}`, `{{phone}}`, `{{message}}`,
`{{time}}` (`dd/MM/yyyy HH:mm`, Europe/Brussels), `{{page}}` and `{{language}}`. Names are case-sensitive;
whitespace inside the braces is allowed (`{{ name }}`); an unknown placeholder is refused when saving
(`contactEmail.placeholder.unknown`, on the field it is in). In the HTML every value is HTML-encoded and
the message's line breaks become `<br>`; in the subject values are plain text and line breaks become
spaces. An empty phone number is empty. The subject is 1–200 characters, the HTML 1–200 000 (images can
be embedded as `data:` URIs). The HTML is trusted content-admin input and is not sanitised. Saving records
`contactEmail.updated`.

**Testmail sturen** (`POST /api/contact-email-templates/test`, activity `contactEmail.tested`) sends the
saved template, filled in with a sample message (Jan Peeters), to the configured `Recipients` (never to a
visitor) right away, and shows what the provider answered. The preview renders the same sample without
sending.

The Graph sender turns every `<img src="data:image/(png|jpeg|gif|webp);base64,…">` into an inline
attachment referenced as `cid:…`, because Gmail and other clients block `data:` images. Base64 that does
not decode is left as it is.

The automatic reply goes **to the visitor**, from the sender mailbox, without Reply-To: when the visitor
answers it, the answer arrives in the sender mailbox. Seeding a site's templates is described in
[new-site.md](new-site.md) (`contact-emails.json`).

## Configuration

Configuration lives in appsettings and in environment variables. In an environment variable, `__`
stands for `:`, for example `ContactRequests__Graph__ClientSecret`.

### Admin API: `ContactRequests`

| Key | Default | Meaning |
|---|---|---|
| `Sender` | `Log` | `Log` sends no email: it logs that the request was delivered (by id only) and succeeds. Use it in development and tests. `Graph` sends through Microsoft 365. |
| `RetentionDays` | `90` | Requests older than this are deleted daily. The admin shows the value. |
| `DispatchIntervalSeconds` | `10` | Pause between two runs of the delivery job. |
| `SendSpacingMilliseconds` | `1000` | Least time between the start of two sends (a notification and an automatic reply are two sends). |
| `Graph:TenantId` | none | Directory (tenant) id of the Microsoft 365 tenant. |
| `Graph:ClientId` | none | Application (client) id of the app registration. |
| `Graph:ClientSecret` | none | The client secret **value**. Keep it in an environment variable or a secret store, never in appsettings. |
| `Graph:SenderMailbox` | none | The mailbox the notifications and automatic replies are sent from. Bounces, and visitors' answers to an automatic reply, arrive here. |
| `Graph:Recipients` | none | Who receives the notifications and the test e-mails. Each element may hold several addresses separated by `,` or `;`, so `ContactRequests__Graph__Recipients__0="a@example.org,b@example.org"` works. |
| `Graph:AuthorityHost` | `https://login.microsoftonline.com/` | Entra ID sign-in host. |
| `Graph:GraphBaseUrl` | `https://graph.microsoft.com` | Microsoft Graph root. The token scope is `{GraphBaseUrl}/.default`. |
| `Graph:TimeoutSeconds` | `15` | Time one delivery may take (sign-in included) before it counts as a transient failure. |

The host does not start when a number is out of range or a URL is not absolute `https`. If `Sender` is
`Graph` and settings are missing, the host does start, but it logs a warning at startup that names the
missing keys (never their values). Requests are still stored, and every delivery fails permanently with
`Microsoft Graph is not configured: … missing` until the settings are complete. After you fix the
configuration, send the failed messages again from the admin.

### Public API: rate limit and trusted proxies

| Key | Default | Meaning |
|---|---|---|
| `ContactRequests:RateLimit:PermitLimit` | `5` | Requests one visitor may send per window. |
| `ContactRequests:RateLimit:WindowSeconds` | `600` | Length of the fixed window. |
| `ForwardedHeaders:KnownProxies` | none | IP addresses whose `X-Forwarded-For` is believed, such as the website container's address. |
| `ForwardedHeaders:KnownNetworks` | none | CIDR ranges whose `X-Forwarded-For` is believed, such as `10.200.6.0/23`. |

Trust works like this:

- When either list is set, exactly the listed addresses and ranges are trusted. Loopback is trusted only
  when it is listed.
- When neither list is set, **Development** trusts loopback, because the website's dev server calls
  from the same machine. Every other environment trusts nobody.
- An entry that is not an IP address or a CIDR range stops the host at startup, with a message that
  names the entry.

In production the website server is a proxy, so its address or network **must** be listed. Otherwise
every visitor shares the website server's rate-limit bucket, and the form stops accepting messages after
five submissions per ten minutes site-wide.

The rate limit is per client address. IPv6 clients are limited per /64, the block one subscriber gets.

## Microsoft 365 mailbox setup (Microsoft Graph, app-only)

The backend signs in as an app with a client secret (client credentials) and calls
`POST {GraphBaseUrl}/v1.0/users/{SenderMailbox}/sendMail` with `saveToSentItems: true`:

- **Notification**: to the recipients, Reply-To the visitor (so the site owner can just press Reply).
- **Automatic reply**: to the visitor, without Reply-To.
- **Subject and body**: the template rendered with the request (see [E-mail templates](#e-mail-templates));
  inline images as inline attachments.

The app may send **only as the sender mailbox**. That limit comes from Exchange Online RBAC for
Applications
([learn.microsoft.com/en-us/exchange/permissions-exo/application-rbac](https://learn.microsoft.com/en-us/exchange/permissions-exo/application-rbac)),
not from an Entra ID API permission.

> **Do not grant or consent the Microsoft Graph `Mail.Send` application permission in Entra ID.**
> Permissions granted in Entra ID and in Exchange RBAC add up. An app with `Mail.Send` consented in
> Entra ID can send as *every* mailbox in the tenant, which makes the Exchange scope below useless. If it
> was consented earlier, remove the permission from the app registration and revoke the admin consent.

1. **App registration and client secret.** In the Entra admin center, go to *App registrations* →
   *New registration*, name it `<site> website`, and choose single tenant. Do not add a redirect URI.
   Under *Certificates & secrets*, create a client secret and copy its **Value** (not the Secret ID)
   into `ContactRequests:Graph:ClientSecret`. Write down its expiry date. Copy the *Directory (tenant)
   ID* into `TenantId` and the *Application (client) ID* into `ClientId`. Do **not** add a Microsoft
   Graph mail permission under *API permissions*.
2. **Connect to Exchange Online PowerShell** as an Exchange administrator:

   ```powershell
   Connect-ExchangeOnline
   ```

3. **Register the app's service principal in Exchange.** Take both ids from *Enterprise applications*
   (not from App registrations): the *Application ID* (`<AppId>`) and the *Object ID* (`<ObjectId>`) of
   the enterprise application. The object id of the app registration is a different value and does not
   work here.

   ```powershell
   New-ServicePrincipal -AppId <AppId> -ObjectId <ObjectId> -DisplayName "<site> website"
   ```

4. **Create a scope that contains only the sender mailbox:**

   ```powershell
   New-ManagementScope -Name "<site> website sender" -RecipientRestrictionFilter "PrimarySmtpAddress -eq '<sender mailbox>'"
   ```

5. **Allow the app to send mail within that scope:**

   ```powershell
   New-ManagementRoleAssignment -App <ObjectId> -Role "Application Mail.Send" -CustomResourceScope "<site> website sender"
   ```

6. **Verify** that the mailbox is in scope:

   ```powershell
   Test-ServicePrincipalAuthorization -Identity <AppId> -Resource <sender mailbox>
   ```

   The `Application Mail.Send` row must show `InScope` **True**. Test another mailbox too: it should
   show `False`.

**Changes take 30 minutes to 2 hours to take effect.** Exchange caches application permissions. In the
first hours after setup, or after changing the scope or the role assignment, Graph can still answer
**403 `ErrorAccessDenied`**. If the steps above are done and `Test-ServicePrincipalAuthorization`
reports `InScope True`, a 403 in that period is most likely this cache delay: wait, then send the failed
messages again from the admin. The log line for this error says the same.

Then set `ContactRequests:Sender` to `Graph`, fill in `SenderMailbox` and `Recipients`, and restart the
Admin API. At startup, the log reports `Contact requests are emailed through Microsoft Graph to N
recipient(s)`.

### Testing it locally

The same app registration works from a developer machine: sending signs in as the app, so no redirect
URI or localhost entry is needed. Put `CONTACT_SENDER=Graph`, the `GRAPH_*` values, `CONTACT_SENDER_MAILBOX`
and `CONTACT_RECIPIENTS` in the untracked `sites/<slug>/secrets.env`; for `scripts/site-env.sh` they win
over `site.env`, which stays on `Log`. Source `scripts/site-env.sh <slug>` again, restart the Admin API,
and send the contact form on `http://localhost:3000`. Use a recipient you read yourself.

### What a 202 means

Graph answers `202 Accepted` when it has accepted the message for delivery, not when the message has
been delivered. Bounces (non-delivery reports) arrive in the **sender mailbox**, so someone should read
it, or forward it to a mailbox that someone does read. Every request in the admin shows Graph's
`request-id` for the accepted message.

Exchange Online allows a mailbox to send about 30 messages per minute. Above that, Graph answers `429`,
which is retried after `Retry-After`.

### Client secret rotation

A client secret expires after at most 24 months. An expired secret fails every delivery permanently
with `AADSTS7000222`. Set a reminder well before the expiry date, then:

1. In the app registration, under *Certificates & secrets*, add a **new** secret. Keep the old one for
   now.
2. Put the new value in `ContactRequests__Graph__ClientSecret` (environment or secret store) and restart
   the Admin API. Tokens are cached in memory only, so the restarted host signs in with the new secret.
3. Check that new messages are sent: the admin's message list, or log lines `was delivered on attempt`.
4. Delete the old secret.

If the secret already expired, messages are kept as `failed`. Send them again from the admin after you
rotate the secret.

## Logs

Every attempt is logged with the e-mail's kind (`Notification` or `AutoReply`), the request id, attempt
number, status code, provider response, duration and error kind:

- **Information**: `The Notification e-mail of contact request {id} was delivered on attempt {n}: status 202 …`
- **Warning**, for each failed attempt: `Delivery attempt {n} of the AutoReply e-mail of contact request
  {id} failed ({ErrorKind}) … Next attempt at …`
- **Error**, when an e-mail gives up: `The Notification e-mail of contact request {id} failed after {n}
  attempt(s) …`
- **Warning** from the Graph sender, with Graph's `error.code`, `error.message`,
  `innerError.request-id` and `date` (or the AADSTS code of a sign-in error), plus a hint about what to
  check.

The logs never contain the subject or the visitor's name, email, phone or message. If a provider's error text repeats
one of them, it is replaced by `[redacted]` before it is logged or stored. The Public API logs a
honeypot hit and a rate-limit refusal without the visitor's address.

## Troubleshooting

| Logged code or text | Kind | Cause | Fix |
|---|---|---|---|
| `AADSTS7000215` | permanent | Wrong client secret; often the Secret ID was copied instead of the Value. | Put the secret's **Value** in `ClientSecret`. |
| `AADSTS7000222` | permanent | The client secret has expired. | Rotate the secret (see above). |
| `AADSTS700016` | permanent | `ClientId` is not an app registration in this tenant. | Check `ClientId` and `TenantId`. |
| `AADSTS90002`, `AADSTS900023` | permanent | `TenantId` is wrong or malformed. | Use the *Directory (tenant) ID*. |
| `AADSTS1002012` | permanent | The token scope is invalid. | `GraphBaseUrl` must be the Graph root, such as `https://graph.microsoft.com`. |
| Sign-in failed, `no AADSTS code` | transient | The token endpoint could not be reached or failed itself. | Check DNS and outbound HTTPS to `login.microsoftonline.com`. |
| `401 InvalidAuthenticationToken` | permanent | Graph refused the token. | Check `TenantId`; the app must be in the mailbox's tenant. |
| `403 ErrorAccessDenied` | permanent | Within 30 minutes to 2 hours of setup or a change: the Exchange permission cache. Otherwise the role assignment is missing, or the mailbox is outside the management scope. | Wait and retry. Otherwise run `Test-ServicePrincipalAuthorization` and redo steps 3 to 5. |
| `403 ErrorSendAsDenied` | permanent | The app may not send as this mailbox. | Check the scope's `RecipientRestrictionFilter`. |
| `404 ErrorInvalidUser`, `404 ResourceNotFound` | permanent | `SenderMailbox` does not exist in this tenant. | Fix `SenderMailbox`. |
| `404 MailboxNotEnabledForRESTAPI` | permanent | The mailbox has no Exchange Online mailbox (not licensed, inactive or on-premises). | Use a licensed Exchange Online or shared mailbox. |
| `400 ErrorInvalidRecipients` | permanent | A recipient address is invalid. | Fix `Recipients`. |
| `429 ApplicationThrottled` and other 429s | transient | Throttling (about 30 messages per minute per mailbox). | Nothing to do: retried after `Retry-After`. |
| `5xx` (`ServiceNotAvailable`, …) | transient | Problem on Microsoft's side. | Nothing to do: retried on the schedule. |
| `Microsoft did not answer within N s.` | transient | Timeout. | Retried. If it keeps happening, check the network or raise `Graph:TimeoutSeconds`. |
| `Could not reach Microsoft (ConnectionError): …` | transient | Network error. | Check DNS and outbound HTTPS to `graph.microsoft.com`. |
| `Microsoft Graph is not configured: … missing` | permanent | `Sender` is `Graph` but settings are missing. The startup warning names them. | Set them, restart, then retry the failed messages. |
| `The ContactRequests:Graph settings are invalid: …` | permanent | For example, a malformed `TenantId`. | Fix the setting. |
| `Not sent: the automatic reply in 'xx' was disabled or deleted after the message arrived.` | permanent | The language's automatic reply was switched off or removed (or its language deleted) between the message's arrival and the send. | Turn it on again under **E-mailsjablonen** if the reply should go out, then send the message again. |
| Public API answers `503` | n/a | The Public API cannot reach Postgres. | Check the database; the website shows its fallback contact details. |
| Public API answers `429` for everyone | n/a | The website server is not a trusted proxy, so all visitors share its bucket. | Set `ForwardedHeaders:KnownProxies` or `KnownNetworks`. |
