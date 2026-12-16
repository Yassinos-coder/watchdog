---
'@watchdog/server': minor
'@watchdog/web': minor
---

A Source maps page shows the releases received, their files, releases still missing maps and why an upload was refused. `GET /api/projects/:id/releases` now returns `{ releases, lastRejection }`.
