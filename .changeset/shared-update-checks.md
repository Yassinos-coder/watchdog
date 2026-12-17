---
'@watchdog/server': minor
---

Servers configured with REDIS_URL now share update checks across replicas and restarts. Without Redis, each server continues to cache checks locally.
