import { describe, expect, it } from 'vitest';
import { PublicUrlUtils } from './public-url.utils';

const PROVIDER = 'https://watchdog-production.up.railway.app';
const CUSTOM = 'https://errors.example.com';

describe('PublicUrlUtils.shouldAdopt', () => {
  it('takes a custom domain over the provider domain', () => {
    expect(PublicUrlUtils.shouldAdopt(PROVIDER, CUSTOM)).toBe(true);
  });

  it('never lets the provider domain replace a custom domain', () => {
    expect(PublicUrlUtils.shouldAdopt(CUSTOM, PROVIDER)).toBe(false);
  });

  it('follows a move from one custom domain to another', () => {
    expect(PublicUrlUtils.shouldAdopt(CUSTOM, 'https://watchdog.example.org')).toBe(true);
  });

  it('ignores localhost once a public address is known', () => {
    expect(PublicUrlUtils.shouldAdopt(CUSTOM, 'http://localhost:3000')).toBe(false);
  });

  it('takes a public address over localhost', () => {
    expect(PublicUrlUtils.shouldAdopt('http://localhost:3000', PROVIDER)).toBe(true);
  });

  it('does nothing when the address is the same', () => {
    expect(PublicUrlUtils.shouldAdopt(CUSTOM, CUSTOM)).toBe(false);
  });
});

describe('PublicUrlUtils.isProviderUrl', () => {
  it('recognises generated hosting domains', () => {
    for (const url of [PROVIDER, 'https://a.onrender.com', 'https://a.fly.dev', 'https://a.koyeb.app']) {
      expect(PublicUrlUtils.isProviderUrl(url)).toBe(true);
    }
  });

  it('does not treat a lookalike domain as a provider', () => {
    expect(PublicUrlUtils.isProviderUrl('https://up.railway.app.example.com')).toBe(false);
  });
});

describe('PublicUrlUtils.sameOriginRequest', () => {
  it('returns the browser origin when it is the host that was called', () => {
    expect(PublicUrlUtils.sameOriginRequest(CUSTOM, 'errors.example.com')).toBe(CUSTOM);
  });

  it('rejects an origin that is not the host that was called', () => {
    expect(PublicUrlUtils.sameOriginRequest('https://evil.example', 'errors.example.com')).toBeNull();
  });

  it('rejects a missing, opaque or non-web origin', () => {
    expect(PublicUrlUtils.sameOriginRequest(undefined, 'errors.example.com')).toBeNull();
    expect(PublicUrlUtils.sameOriginRequest('null', 'errors.example.com')).toBeNull();
    expect(PublicUrlUtils.sameOriginRequest('file://errors.example.com', 'errors.example.com')).toBeNull();
  });
});
