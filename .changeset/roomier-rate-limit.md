---
'@watchdog/server': patch
---

The general rate limit is 600 requests a minute per address instead of 60, so ordinary use of the dashboard no longer gets an address blocked. Sign-in routes have their own counters, so other traffic can no longer add to the attempts they allow.
