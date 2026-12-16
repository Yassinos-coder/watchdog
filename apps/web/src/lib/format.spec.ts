import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Format } from './format';

describe('Format', () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 11, 16, 12) }));
  afterEach(() => void vi.useRealTimers());

  it('counts back for the last week', () => {
    expect(Format.relativeTime(new Date(2026, 11, 14, 12))).toBe('2 days ago');
  });

  it('gives the date after a week, with the year only when it differs', () => {
    expect(Format.relativeTime(new Date(2026, 10, 3, 12))).toBe('Nov 3');
    expect(Format.relativeTime(new Date(2025, 10, 3, 12))).toBe('Nov 3, 2025');
  });

  it('pluralizes counts', () => {
    expect(Format.count(1, 'map')).toBe('1 map');
    expect(Format.count(2, 'map')).toBe('2 maps');
  });

  it('prints sizes in the closest unit', () => {
    expect(Format.bytes(512)).toBe('512 B');
    expect(Format.bytes(2048)).toBe('2 kB');
    expect(Format.bytes(3_500_000)).toBe('3.3 MB');
  });
});
