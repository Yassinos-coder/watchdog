# Watchdog

Free, MIT, self-hosted error tracking, tracing and session replay (a Sentry alternative). Own protocol and own SDKs, not Sentry-compatible. Bun workspaces + Turborepo, Node 26, TypeScript.

Setup, commands and the contribution flow are in [CONTRIBUTING.md](CONTRIBUTING.md); security reporting in [SECURITY.md](SECURITY.md); Railway deployment in `docs/railway.md`. Read them when the task touches that area; do not copy them here.

## Layout

| Path | What it is |
| --- | --- |
| `apps/server` | NestJS + Prisma + Postgres API (Winston logging, `nestjs-shield`, optional Redis) |
| `apps/web` | Dashboard (React, Vite, Tailwind). Fully responsive; verify visuals with a browser, not just tests |
| `apps/docs` | Documentation site |
| `packages/*` | SDKs published as `@watchdog-sdk/{core,browser,react,node,cli,react-native}` plus the Python SDK |

## Commands

- `bun run check` before any push: typecheck, tests, build and package verification.
- `bun run --cwd apps/server test:e2e` runs integration tests against a throwaway database (needs `docker compose up -d postgres redis`; dev Postgres is on port 5433).
- Prisma refuses `migrate reset` without consent; do not bypass it.
- `bunfig.toml` sets a seven-day release cooldown for new dependency versions. For a vetted urgent patch add `package@x.y.z` to `minimumReleaseAgeExcludes`; do not lower the cooldown.

## Releases (important)

- No GitHub Actions (removed 2026-12-21; do not add it back). A push releases nothing. Releases are by hand and only when the user asks: see "Releasing" in `CONTRIBUTING.md`. A change that alters a published package needs a changeset. All packages share one version.
- Auth: email + password with forced MFA (TOTP, passkey, email code), recovery codes, `SETUP_TOKEN`. Alerts go to Slack/Discord webhooks, Telegram and SMTP email; webhook hosts are allowlisted.
- Must stay portable (Railway and other hosts): `PORT`, `DATABASE_URL`, `APP_URL` auto-detect, migrate on boot. `railway.json` is a published template artifact; do not remove it.

Global coding rules come from the maintainer's own tooling configuration.
