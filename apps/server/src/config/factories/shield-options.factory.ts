import type { ShieldConfig } from 'nestjs-shield';

// The library's 60 a minute banned people for ordinary use: one dashboard page makes several requests
// and refreshes them. Sign-in routes keep their own, much lower limits.
const DEFAULT_LIMIT_PER_MINUTE = 600;
const MINUTE_MS = 60_000;

export class ShieldOptionsFactory {
  static fromEnvironment(env: NodeJS.ProcessEnv = process.env): ShieldConfig {
    const entries = (env.SHIELD_WHITELIST ?? '')
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean);
    const config: ShieldConfig = {};
    // Passed only when SHIELD_LIMIT is unset, because these options override the variables.
    if (!env.SHIELD_LIMIT) {
      config.rateLimit = { limit: DEFAULT_LIMIT_PER_MINUTE, ttl: Number(env.SHIELD_TTL) || MINUTE_MS };
    }
    if (entries.length > 0) {
      config.whitelist = {
        ips: entries.filter((entry) => !entry.includes('/')),
        cidrs: entries.filter((entry) => entry.includes('/')),
      };
    }
    return config;
  }
}
