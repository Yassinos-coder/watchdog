---
'@watchdog/server': patch
'@watchdog/web': patch
---

The server answers 404 for missing files and hidden paths such as `/.env` instead of returning the dashboard page.
