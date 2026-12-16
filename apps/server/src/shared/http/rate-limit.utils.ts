import type { RateLimitConfig } from 'nestjs-shield';

const MINUTE_MS = 60_000;

export class RateLimitUtils {
  /**
   * A limit with its own counter per address. Routes without a named counter share one, and ordinary
   * traffic there would refill the attempts a sign-in route allows.
   */
  static perMinute(counter: string, limit: number): RateLimitConfig {
    return { limit, ttl: MINUTE_MS, keyBy: (request) => `${counter}:${request.ip}` };
  }
}
