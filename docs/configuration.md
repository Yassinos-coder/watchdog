# Configuration

All settings are environment variables.

## Required

| Variable | Meaning |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `WATCHDOG_SECRET_KEY` | At least 32 characters. Encrypts stored secrets. Generate with `openssl rand -hex 32`. Do not lose it |

## Common

| Variable | Default | Meaning |
| --- | --- | --- |
| `APP_URL` | detected on Railway, Render, Fly | Public address, used in DSNs, invite links, alerts, passkeys and OAuth. Left unset, it follows the domain an administrator opens the dashboard on. Setting it fixes the address: see [Moving to a custom domain](railway.md#moving-to-a-custom-domain) |
| `PORT` | `3000` | Port to listen on |
| `SETUP_TOKEN` | printed in the log | Token needed to create the owner |
| `TRUST_PROXY` | `false` | Number of proxy hops in front of the app |
| `CORS_ORIGINS` | none | Extra allowed origins, comma separated |
| `INGEST_EVENTS_PER_MINUTE` | `6000` | Per-project ingest limit |
| `REDIS_URL` | none | Shares HTTP rate limits, project ingest quotas and update checks across instances. Without Redis or during an outage, each instance uses local limits and a local cache |
| `SHIELD_WHITELIST` | none | Comma-separated IPs or CIDR ranges that skip rate limits and IP blocks. Other `SHIELD_*` settings are listed under [Blocked by the shield](railway.md#blocked-by-the-shield-temporary-ip-ban) |
| `DOCS_URL` | GitHub docs | Where in-app help links point |
| `UPDATE_CHECK` | `true` | Owners and admins see a notice when a newer Watchdog version is published. Set to `false` to stop the server contacting the npm registry |

## Email

`SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`. Or `RESEND_API_KEY` with `SMTP_FROM` to send over HTTPS instead. You can also set these in the app. See [Email](alerts/email.md).

## Sign-in

`OAUTH_GOOGLE_CLIENT_ID`, `OAUTH_GOOGLE_CLIENT_SECRET`, `OAUTH_GITHUB_CLIENT_ID`, `OAUTH_GITHUB_CLIENT_SECRET`. See [OAuth](oauth.md).

## Retention

`RETENTION_EVENT_DAYS`, `RETENTION_PERFORMANCE_DAYS`, `RETENTION_ROLLUP_DAYS`, `RETENTION_REPLAY_DAYS`. See [Data retention](retention.md).
