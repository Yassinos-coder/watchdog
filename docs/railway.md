# Deploy to Railway

Watchdog runs on Railway as two services: Watchdog itself (built from the repo's Dockerfile) and PostgreSQL. The repo's `railway.json` sets the Dockerfile build, the health check at `/api/health/live` and the restart policy.

## One click

Use the Watchdog template from the README. It creates:

| Service | Source | Notes |
| --- | --- | --- |
| `Watchdog` | this repository, `docker/Dockerfile` | Public domain, health check at `/api/health/live` |
| `Postgres` | Railway PostgreSQL | Provides `DATABASE_URL` |

Everything is filled in for you, including the public domain and a generated `WATCHDOG_SECRET_KEY`. `APP_URL` is detected from the Railway domain. If you add a custom domain later, follow [Moving to a custom domain](#moving-to-a-custom-domain) below.

## First run

1. Open the generated domain.
2. Enter the setup token. Set `SETUP_TOKEN` yourself, or read it from the service's deploy logs (`First-run setup token`).
3. Create the owner account and add two-step verification.

Back up `WATCHDOG_SECRET_KEY`. Stored alert credentials cannot be decrypted without it. Database migrations run automatically on every start.

## Manual setup

1. Create a project from the GitHub repository. Railway reads `railway.json` and builds the Dockerfile.
2. Add a PostgreSQL database and reference its `DATABASE_URL` from the service.
3. Set `WATCHDOG_SECRET_KEY` to a random value of at least 32 characters (`openssl rand -hex 32`) and `TRUST_PROXY` to `1`.
4. Under the service's **Networking** tab, choose **Generate domain**.

## Optional Redis

Watchdog runs with PostgreSQL alone. To share HTTP rate limits, per-project ingest quotas and update checks across replicas, add a Redis service. In **Watchdog → Variables → RAW Editor**, add this line.

::: v-pre
```env
REDIS_URL=${{Redis.REDIS_URL}}
```
:::

Replace `Redis` with your service name if it differs. Deploy the variable change. No other flag is needed.

Each replica uses local limits and a local update cache if Redis is unreachable. Sessions stay in PostgreSQL. Remove the variable and redeploy to switch back to local limits.

## Moving to a custom domain

Until you set `APP_URL` yourself, Watchdog follows the domain you use. Open the dashboard on your own domain as an administrator and it becomes the address in every DSN, invite link, alert and passkey. Opening the generated Railway domain again does not undo that. **Settings, General** shows the current address and lets you switch it by hand.

1. **Add the domain** to the `Watchdog` service under **Networking, Custom Domain**, and create the DNS record Railway shows you. Wait until Railway reports the domain as active.
2. **Open the new domain** and sign in. On a fresh instance, run the whole setup there.
3. **Check your sign-in methods.** Passkeys are bound to the host they were created on, so passkeys made on the old domain stop working. Keep a recovery code, an authenticator app or email codes, then add a new passkey under **Security**.
4. **Update the DSN host in every app** that already reports to Watchdog. A DSN contains the host (`https://<key>@watchdog.example.com/<project-id>`), so apps keep sending to the old address until their variable is changed. Redeploy or rebuild each app, because front-end apps bake the DSN into their bundle.
5. **Update OAuth callback URLs** at Google or GitHub if you use them.

If you prefer a fixed address, set `APP_URL` to the origin (for example `https://watchdog.example.com`, no path, no trailing slash) and redeploy. It then wins over whatever address the dashboard is opened on. A generated provider domain in `APP_URL`, such as `*.up.railway.app`, does not count as fixed.

## Email on Railway

Railway allows outbound SMTP on the Pro plan and above. On other plans a test email ends in a connection timeout: use the [Resend provider](alerts/email.md#send-with-resend), which sends over HTTPS.

## Reading the logs

In production every log line is one JSON object, so Railway's log explorer can filter on it. Useful filters:

| Filter | Shows |
| --- | --- |
| `@level:error` | Everything that failed |
| `@event:mail.send.failed` | Why an email did not leave, with a `hint` |
| `@event:sourcemaps.upload.rejected` | Refused source map uploads |
| `@event:auth.login.failed` | Refused sign-ins |
| `@event:public_url.changed` | When the public address moved |
| `@requestId:<id>` | Every field of one request |

Set `LOG_LEVEL=debug` to also see startup wiring and health checks.

## Blocked by the shield (temporary IP ban)

Watchdog uses [nestjs-shield](https://github.com/Yassinos-coder/nestjs-shield) to rate limit requests. Each address may make 600 requests a minute (`SHIELD_LIMIT` changes it). Sign-in is much tighter and counted separately, so other traffic never adds attempts:

| Requests | Per address, per minute |
| --- | --- |
| Sign in and first setup | 20 |
| Second step (MFA) | 30 |
| Google or GitHub sign-in | 30 |
| Invite links | 20 |
| Changing your email or password | 20 |

SDKs, source map uploads and MCP clients have their own, higher limits.

An address that keeps being rejected (default: 10 rejections within a minute) is blocked for 5 minutes, and the block doubles on every repeat, up to a day. That can include your own address, for example after a burst of failed requests from a broken script or a misconfigured proxy. While blocked, the app shows "Access temporarily blocked" with the time left.

Behind Railway, set `TRUST_PROXY=1` (the template does). Without it every visitor shares the proxy address and one bad client blocks everyone. If your domain is proxied through Cloudflare there are two hops, so set `TRUST_PROXY=2`; Watchdog then reads the visitor's address from Cloudflare's header.

To recover:

- **Wait.** The message says how long. The block ends by itself.
- **Restart the service** on Railway. Blocks are held in memory, so a restart clears them. If `REDIS_URL` is set, blocks are stored there and survive restarts: wait for the block to expire.
- **Use the shield dashboard.** Set `SHIELD_DASH=true`, `SHIELD_ADMIN_USER` and `SHIELD_ADMIN_PASSWORD`, redeploy, and open `/api/shield/admin`. It lists blocked addresses and lets you lift them. The dashboard is exempt from the shield, so it stays reachable. Turn it off again when you are done.

To tune it, set `SHIELD_AUTOBAN_THRESHOLD`, `SHIELD_AUTOBAN_WINDOW` and `SHIELD_AUTOBAN_DURATION` (milliseconds), or list trusted addresses in `SHIELD_WHITELIST` (comma-separated IPs or CIDR ranges, for example `203.0.113.7,198.51.100.0/24`). Whitelisted addresses skip every check, so only list addresses you control.

## Telling your channels about restarts

Watchdog sends a message to your alert channels when it is about to stop and again when it is back. Railway only waits 0 seconds after asking a service to stop by default, so the template sets this variable on the Watchdog service. If you deployed another way, add it yourself or the first message may not leave in time:

```
RAILWAY_DEPLOYMENT_DRAINING_SECONDS=10
```

See [Restart notices](alerts/overview.md#restart-notices).

## Keeping the database small

Replays and performance data grow fastest. Lower [`RETENTION_REPLAY_DAYS` and `RETENTION_PERFORMANCE_DAYS`](retention.md) if storage becomes a concern.

## Publishing the template (maintainers)

The template is built in Railway's dashboard. The GitHub repository must be public and `bun run build` and `bun run test` must pass on `main`. Railway's dashboard changes over time, so if a menu name differs, look for the closest match.

1. In Railway, create a new template project.
2. Add a service from the GitHub repo `Yassinos-coder/watchdog`. Name it `Watchdog`.
3. Add a **PostgreSQL** service from Railway's database list. Keep its name as `Postgres`.
4. On the `Watchdog` service open **Variables, RAW Editor** and paste:

::: v-pre
```env
DATABASE_URL=${{Postgres.DATABASE_URL}}
WATCHDOG_SECRET_KEY=${{secret(64, "abcdef0123456789")}}
TRUST_PROXY=1
SETUP_TOKEN=${{secret(32)}}
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=
```
:::

If the editor rejects the empty values, remove the `SMTP_` lines. The app runs without them.

5. Add descriptions, for example to `SMTP_HOST`: "Optional: your mail server, used for invites and email codes", and to `SETUP_TOKEN`: "Needed once to create the owner account".
6. Enable a public domain for the `Watchdog` service.
7. Click **Publish to Marketplace** and fill in the listing.

### Check it works

After publishing, deploy it into a throwaway project and verify:

1. The deploy goes green and the health check at `/api/health/live` passes.
2. The generated domain opens the setup screen.
3. Creating the owner with the `SETUP_TOKEN` variable works.
4. Opening **Projects**, creating a project and sending a test error from an SDK shows an issue.

Then delete the throwaway project.
