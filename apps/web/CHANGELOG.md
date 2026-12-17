# @watchdog/web

## 0.13.0

### Minor Changes

- edc3075: Copy an issue as Markdown with all retained events, stack traces, breadcrumbs and captured context. Watchdog masks common credential fields before copying.
- 5ba5c88: A project can be created straight from the project dropdown.
- 5ba5c88: The public address follows the domain the dashboard is opened on, so a custom domain works without changing `APP_URL`. Setting `APP_URL` to your own domain still fixes it.
- 5ba5c88: Email can be sent through Resend over HTTPS, for hosts that block SMTP, and a failed send says why and what to try.
- 5ba5c88: A Source maps page shows the releases received, their files, releases still missing maps and why an upload was refused. `GET /api/projects/:id/releases` now returns `{ releases, lastRejection }`.
- 5ba5c88: Production logs are one JSON object per line, with an `event` name and request ids, and without startup noise.

### Patch Changes

- 5ba5c88: Faster, steadier interface: press feedback, shorter transitions, no animation for keyboard actions, pointer cursors, and phone and reduced-motion fixes.
- 5ba5c88: Invite tokens are redacted from request logs, a failed sign-in code no longer reveals the email setup, and a rejected upload token no longer puts the caller's release name on the dashboard.
- 5ba5c88: The server answers 404 for missing files and hidden paths such as `/.env` instead of returning the dashboard page.
- 5ba5c88: The dashboard no longer loads blank when the server is reached over plain HTTP.
- 5ba5c88: Source maps uploaded again for the same release are used straight away, without a restart.
- 5ba5c88: Dashboard pages load on demand, which makes the first download about a third of its previous size.
- 5ba5c88: API requests are validated with Zod. Errors read `field: reason`, and names made only of spaces are rejected.

## 0.12.3

No changes in this release.

## 0.12.2

### Patch Changes

- Dashboard editing is easier: a card dropped onto another now pushes the others down instead of being refused, edit mode shows a faint grid of small squares limited to your content plus two spare rows (never more than 30 rows), and the sidebar stays full height while the page scrolls

## 0.12.1

### Patch Changes

- Dashboards have an Edit dashboard mode: drag handles, resizing, add widget and delete only appear while editing, with Save dashboard and Cancel. Text no longer gets selected while dragging a card
