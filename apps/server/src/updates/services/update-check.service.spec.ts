import { ConfigService } from '@nestjs/config';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RedisService } from '../../redis/redis.service';
import { FAILURE_CACHE_MS, SUCCESS_CACHE_MS } from '../constants/update.constants';
import { UpdateCheckService } from './update-check.service';

const client = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
  on: vi.fn(),
  status: 'ready',
}));

vi.mock('ioredis', () => ({
  default: class {
    constructor() {
      return client;
    }
  },
}));

function createService(url = 'redis://localhost', enabled = true) {
  const config = new ConfigService({
    redis: { url },
    updates: { enabled, currentVersion: '1.0.0' },
  });
  return new UpdateCheckService(config, new RedisService(config));
}

describe('UpdateCheckService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ version: '1.2.0' })),
    );
    client.get.mockResolvedValue(null);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('shares the latest version while comparing against the running server', async () => {
    await createService().getStatus();
    expect(client.set).toHaveBeenCalledWith(
      'app:watchdog:updates:latest',
      '1.2.0',
      'PX',
      SUCCESS_CACHE_MS,
    );
    client.get.mockResolvedValue('1.2.0');
    expect(await createService().getStatus()).toMatchObject({
      latestVersion: '1.2.0',
      updateAvailable: true,
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('keeps the local cache without Redis', async () => {
    const service = createService('');
    await service.getStatus();
    await service.getStatus();
    expect(client.get).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it.each(['get', 'set'] as const)('uses local results when Redis %s fails', async (command) => {
    client[command].mockRejectedValue(new Error('offline'));
    const service = createService();
    expect((await service.getStatus()).latestVersion).toBe('1.2.0');
    await service.getStatus();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('does not overwrite successful checks with a transient failure', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new Error('offline'));
    await createService().getStatus();
    expect(client.set).toHaveBeenCalledWith(
      'app:watchdog:updates:latest',
      '',
      'PX',
      FAILURE_CACHE_MS,
      'NX',
    );
    client.get.mockResolvedValue('');
    expect((await createService().getStatus()).latestVersion).toBeNull();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('skips both Redis and the registry when disabled', async () => {
    await createService('redis://localhost', false).getStatus();
    expect(client.get).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
});
