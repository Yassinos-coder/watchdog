import { describe, expect, it } from 'vitest';
import { ShieldOptionsFactory } from './shield-options.factory';

describe('ShieldOptionsFactory', () => {
  it('adds no whitelist when the variable is empty or missing', () => {
    expect(ShieldOptionsFactory.fromEnvironment({}).whitelist).toBeUndefined();
    expect(ShieldOptionsFactory.fromEnvironment({ SHIELD_WHITELIST: ' , ' }).whitelist).toBeUndefined();
  });

  it('splits addresses and ranges', () => {
    expect(
      ShieldOptionsFactory.fromEnvironment({ SHIELD_WHITELIST: '203.0.113.7, 198.51.100.0/24,2001:db8::1' }),
    ).toMatchObject({
      whitelist: { ips: ['203.0.113.7', '2001:db8::1'], cidrs: ['198.51.100.0/24'] },
    });
  });

  it('raises the general limit unless SHIELD_LIMIT sets one', () => {
    expect(ShieldOptionsFactory.fromEnvironment({}).rateLimit).toEqual({ limit: 600, ttl: 60_000 });
    expect(ShieldOptionsFactory.fromEnvironment({ SHIELD_LIMIT: '90' }).rateLimit).toBeUndefined();
  });
});
