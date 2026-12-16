---
'@watchdog/server': patch
'@watchdog/web': patch
---

Invite tokens are redacted from request logs, a failed sign-in code no longer reveals the email setup, and a rejected upload token no longer puts the caller's release name on the dashboard.
