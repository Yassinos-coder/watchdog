---
'@watchdog/server': patch
'@watchdog/web': patch
---

API requests are validated with Zod. Errors read `field: reason`, and names made only of spaces are rejected.
