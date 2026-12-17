import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

const REDIS_RETRY_DELAY_MS = 30_000;
const REDIS_WARNING_INTERVAL_MS = 60_000;
const REDIS_COMMAND_TIMEOUT_MS = 500;

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private readonly redis?: Redis;
  private redisConnectPromise?: Promise<void>;
  private readonly unavailableUntil = { ingest: 0, updates: 0 };
  private lastRedisWarningAt = 0;

  constructor(configService: ConfigService) {
    const redisUrl = configService.get<string>('redis.url')?.trim();
    if (redisUrl) {
      this.redis = new Redis(redisUrl, {
        commandTimeout: REDIS_COMMAND_TIMEOUT_MS,
        connectTimeout: REDIS_COMMAND_TIMEOUT_MS,
        enableOfflineQueue: false,
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        retryStrategy: () => null,
      });
      this.redis.on('error', () => this.warnRedisUnavailable());
    }
  }

  async run<T>(
    scope: keyof RedisService['unavailableUntil'],
    command: (client: Redis) => Promise<T>,
  ): Promise<T | undefined> {
    const now = Date.now();
    if (!this.redis || now < this.unavailableUntil[scope]) {
      return undefined;
    }
    try {
      await this.connectRedis();
      return await command(this.redis);
    } catch {
      this.unavailableUntil[scope] = Date.now() + REDIS_RETRY_DELAY_MS;
      this.warnRedisUnavailable();
      return undefined;
    }
  }

  onModuleDestroy(): void {
    this.redis?.disconnect();
  }

  private connectRedis(): Promise<void> {
    if (!this.redis || this.redis.status === 'ready') {
      return Promise.resolve();
    }
    if (!this.redisConnectPromise) {
      this.redisConnectPromise = this.redis.connect().finally(() => {
        this.redisConnectPromise = undefined;
      });
    }
    return this.redisConnectPromise;
  }

  private warnRedisUnavailable(): void {
    const now = Date.now();
    if (now - this.lastRedisWarningAt < REDIS_WARNING_INTERVAL_MS) {
      return;
    }
    this.lastRedisWarningAt = now;
    this.logger.warn('Redis unavailable, using local fallbacks');
  }
}
