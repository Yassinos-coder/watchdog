import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../../redis/redis.service';

interface Bucket {
  tokens: number;
  updatedAt: number;
}

const MINUTE_MS = 60_000;
const IDLE_EVICTION_MS = 10 * MINUTE_MS;
const TOKEN_BUCKET_SCRIPT = `
local capacity = tonumber(ARGV[1])
local now = tonumber(ARGV[2])
local bucket = redis.call('HMGET', KEYS[1], 'tokens', 'updatedAt')
local tokens = tonumber(bucket[1]) or capacity
local updatedAt = tonumber(bucket[2]) or now
tokens = math.min(capacity, tokens + math.max(0, now - updatedAt) * capacity / 60000)
local allowed = tokens >= 1 and 1 or 0
redis.call('HSET', KEYS[1], 'tokens', tokens - allowed)
redis.call('HSET', KEYS[1], 'updatedAt', now)
redis.call('PEXPIRE', KEYS[1], 600000)
return allowed
`;

@Injectable()
export class ProjectRateLimiterService {
  private readonly buckets = new Map<string, Bucket>();
  private readonly capacity: number;

  constructor(
    configService: ConfigService,
    private readonly redis: RedisService,
  ) {
    this.capacity = configService.getOrThrow<number>('ingest.eventsPerMinute');
  }

  async consume(projectId: string): Promise<void> {
    const now = Date.now();
    const allowed = await this.redis.run('ingest', (client) =>
      client.eval(
        TOKEN_BUCKET_SCRIPT,
        1,
        `app:watchdog:ingest:limit:${projectId}`,
        this.capacity,
        now,
      ),
    );
    if (allowed === undefined) {
      return this.consumeLocally(projectId, now);
    }
    if (Number(allowed) !== 1) {
      this.throwLimitExceeded();
    }
  }

  private consumeLocally(projectId: string, now: number): void {
    const bucket = this.refill(projectId, now);
    if (bucket.tokens < 1) {
      this.throwLimitExceeded();
    }
    bucket.tokens -= 1;
    this.evictIdle(now);
  }

  private throwLimitExceeded(): never {
    throw new HttpException('Project event quota exceeded', HttpStatus.TOO_MANY_REQUESTS);
  }

  private refill(projectId: string, now: number): Bucket {
    const bucket = this.buckets.get(projectId) ?? { tokens: this.capacity, updatedAt: now };
    const refilled = (Math.max(0, now - bucket.updatedAt) / MINUTE_MS) * this.capacity;
    bucket.tokens = Math.min(this.capacity, bucket.tokens + refilled);
    bucket.updatedAt = Math.max(now, bucket.updatedAt);
    this.buckets.set(projectId, bucket);
    return bucket;
  }

  private evictIdle(now: number): void {
    if (this.buckets.size < 1_000) {
      return;
    }
    for (const [projectId, bucket] of this.buckets) {
      if (now - bucket.updatedAt > IDLE_EVICTION_MS) {
        this.buckets.delete(projectId);
      }
    }
  }
}
